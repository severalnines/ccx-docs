// Builds an RSS feed of CCX releases from docs/admin/Changelog.md.
//
// Runs once, at the end of `docusaurus build` (CI deploy on every push to
// main). It reads the rendered Changelog page, splits it at each
// "## Release Notes - CCX - vX.Y.Z" heading and writes one feed item per
// release to rss.xml next to the page (<outDir>/docs/admin/Changelog/rss.xml).
//
// Nothing to maintain: add releases to Changelog.md as usual, newest first,
// with a "Release date: DD-MM-YYYY" line under the heading.
//
// Safety: build-time only, no runtime code, no dependencies beyond Node.
// Item HTML passes through a strict allowlist (tags and attributes), links
// are limited to http(s)/mailto, and all text is XML-escaped or wrapped in
// CDATA that cannot be closed early.

const fs = require('fs/promises');
const path = require('path');

const RELEASE_HEADING = /^Release notes - CCX - v\d/i;
const RELEASE_DATE = /Release date:\s*(\d{2})-(\d{2})-(\d{4})/;
const MARKDOWN_OPEN = '<div class="theme-doc-markdown markdown">';

// Tags kept in feed items. Everything else is dropped (its text is kept).
const ALLOWED_TAGS = new Set([
  'p', 'br', 'hr', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'strong', 'b',
  'em', 'i', 'code', 'pre', 'blockquote', 'a', 'img', 'table', 'thead',
  'tbody', 'tr', 'th', 'td', 'div', 'span',
]);
const ALLOWED_TAG_START = new RegExp(
  `<(?!/?(?:${[...ALLOWED_TAGS].join('|')})(?: [^<>]*)?>)`,
  'g',
);
// Tags removed together with everything inside them.
const DROPPED_WITH_CONTENT =
  /<(script|style|iframe|frame|frameset|object|embed|applet|svg|math|template|noscript|form|button|input|textarea|select|link|meta|base)\b[\s\S]*?<\/\1\s*>/gi;
const DROPPED_SINGLE =
  /<\/?(script|style|iframe|frame|frameset|object|embed|applet|svg|math|template|noscript|form|button|input|textarea|select|link|meta|base)\b[^>]*>/gi;
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);?/g, (_, d) => safeChar(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function safeChar(code) {
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ''))
    .replace(/​/g, '')
    .trim();
}

// Resolves a link against the Changelog page; null if it is not http(s)/mailto.
function safeUrl(raw, baseUrl) {
  // Drop control characters and whitespace that browsers ignore in schemes.
  const value = decodeEntities(raw).replace(/[\u0000- \u007f]/g, '');
  try {
    const url = new URL(value, baseUrl);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function sanitizeHtml(html, baseUrl) {
  let out = html
    .replace(/<!--[\s\S]*?-->/g, '')
    // Heading permalink icons ("#") are page navigation, not content.
    .replace(/<a\b[^>]*\bclass="hash-link"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(DROPPED_WITH_CONTENT, '')
    .replace(DROPPED_SINGLE, '');

  out = out.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (_, close, name, attrs) => {
    const tag = name.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (close) return `</${tag}>`;

    const kept = [];
    const attrRe = /([^\s"'=<>\/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
    for (const m of attrs.matchAll(attrRe)) {
      const key = m[1].toLowerCase();
      const value = m[2] ?? m[3] ?? m[4] ?? '';
      if (tag === 'a' && key === 'href') {
        const url = safeUrl(value, baseUrl);
        if (url) kept.push(`href="${escapeXml(url)}"`);
      } else if (tag === 'img' && key === 'src') {
        const url = safeUrl(value, baseUrl);
        if (url && !url.startsWith('mailto:')) kept.push(`src="${escapeXml(url)}"`);
      } else if (tag === 'img' && key === 'alt') {
        kept.push(`alt="${escapeXml(decodeEntities(value))}"`);
      }
    }
    if (tag === 'img' && !kept.some((a) => a.startsWith('src='))) return '';
    return `<${tag}${kept.length ? ' ' + kept.join(' ') : ''}>`;
  });

  // Any "<" that does not start one of the tags rebuilt above is made inert text.
  return out.replace(ALLOWED_TAG_START, '&lt;');
}

// Returns the inner HTML of the doc's markdown container, found by matching
// <div> nesting so no closing tags are lost or added.
function extractDocBody(html) {
  const start = html.indexOf(MARKDOWN_OPEN);
  if (start < 0) return null;
  const from = start + MARKDOWN_OPEN.length;
  const divTag = /<(\/?)div\b[^>]*>/gi;
  divTag.lastIndex = from;
  let depth = 1;
  for (let m; (m = divTag.exec(html)); ) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(from, m.index);
  }
  return null;
}

function cdata(s) {
  return `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

module.exports = function changelogFeedPlugin(context, options = {}) {
  const {siteConfig} = context;
  const docRoute = options.docRoute ?? '/docs/admin/Changelog';
  // Default: next to the page, e.g. /docs/admin/Changelog/rss.xml.
  const feedPath = options.feedPath ?? `${docRoute.replace(/^\//, '')}/rss.xml`;
  const maxItems = options.maxItems ?? 20;
  const title = options.title ?? `${siteConfig.title} - Release notes`;
  const description =
    options.description ?? 'New CCX releases: features, improvements and bug fixes.';

  const origin = siteConfig.url.replace(/\/$/, '');
  const pageUrl = origin + siteConfig.baseUrl.replace(/\/$/, '') + docRoute;
  const feedUrl = origin + siteConfig.baseUrl + feedPath;

  return {
    name: 'changelog-feed',

    injectHtmlTags() {
      return {
        headTags: [
          {
            tagName: 'link',
            attributes: {
              rel: 'alternate',
              type: 'application/rss+xml',
              title,
              href: feedUrl,
            },
          },
        ],
      };
    },

    async postBuild({outDir}) {
      const htmlFile = path.join(outDir, docRoute.replace(/^\//, ''), 'index.html');
      const html = await fs.readFile(htmlFile, 'utf8');
      const body = extractDocBody(html);
      if (body === null) {
        throw new Error(`changelog-feed: no doc body found in ${htmlFile}`);
      }

      // Split at every <h2>; each section runs to the next <h2>.
      const h2 = /<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g;
      const heads = [...body.matchAll(h2)];
      const items = [];
      for (let i = 0; i < heads.length && items.length < maxItems; i++) {
        const [whole, id, inner] = heads[i];
        const heading = stripTags(inner);
        if (!RELEASE_HEADING.test(heading)) continue;

        const from = heads[i].index + whole.length;
        const to = i + 1 < heads.length ? heads[i + 1].index : body.length;
        const section = body.slice(from, to);
        const dateMatch = stripTags(section).match(RELEASE_DATE);
        const date = dateMatch
          ? new Date(Date.UTC(+dateMatch[3], +dateMatch[2] - 1, +dateMatch[1]))
          : null;

        items.push({
          title: heading.replace(/^Release notes - /i, ''),
          link: safeUrl('#' + id, pageUrl) ?? pageUrl,
          date: date && !isNaN(date) ? date : null,
          content: sanitizeHtml(section, pageUrl).trim(),
        });
      }

      if (items.length === 0) {
        throw new Error('changelog-feed: no release headings found in the Changelog');
      }

      const lastBuild = items.find((it) => it.date)?.date ?? new Date();
      const xml = [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        '<channel>',
        `<title>${escapeXml(title)}</title>`,
        `<link>${escapeXml(pageUrl)}</link>`,
        `<description>${escapeXml(description)}</description>`,
        '<language>en</language>',
        `<lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`,
        `<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>`,
        ...items.map((it) =>
          [
            '<item>',
            `<title>${escapeXml(it.title)}</title>`,
            `<link>${escapeXml(it.link)}</link>`,
            `<guid isPermaLink="true">${escapeXml(it.link)}</guid>`,
            it.date ? `<pubDate>${it.date.toUTCString()}</pubDate>` : '',
            `<description>${cdata(it.content)}</description>`,
            '</item>',
          ]
            .filter(Boolean)
            .join('\n'),
        ),
        '</channel>',
        '</rss>',
        '',
      ].join('\n');

      const out = path.join(outDir, feedPath);
      await fs.mkdir(path.dirname(out), {recursive: true});
      await fs.writeFile(out, xml);
    },
  };
};

// Exposed for tests only.
module.exports._internal = {sanitizeHtml, safeUrl, extractDocBody, cdata};
