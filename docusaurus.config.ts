import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'CCX Documentation',
  tagline: '',
  favicon: 'img/favicon.ico',

  // Set the production url of your site here
  url: 'https://severalnines.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/ccx-docs/',

  plugins: [require.resolve("@cmfcmf/docusaurus-search-local")],
  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'severalnines', // Usually your GitHub org/user name.
  projectName: 'ccx-docs', // Usually your repo name.
  deploymentBranch: 'gh-pages',

  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          //editUrl:
          //  'https://github.com/ebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        // Product updates: one markdown file per post in blog/, published
        // at /product-updates with an RSS feed at /product-updates/rss.xml.
        blog: {
          routeBasePath: 'product-updates',
          blogTitle: 'CCX Product Updates',
          blogDescription: 'New features, improvements and fixes in CCX.',
          blogSidebarTitle: 'Product Updates',
          blogSidebarCount: 20,
          postsPerPage: 10,
          showReadingTime: false,
          feedOptions: {
            type: 'rss',
            title: 'CCX Product Updates',
            description: 'New features, improvements and fixes in CCX.',
            copyright: `Copyright © ${new Date().getFullYear()} Severalnines AB.`,
            language: 'en',
            limit: 20,
          },
          // Fail on unknown tags/authors so typos don't create stray pages.
          onInlineTags: 'throw',
          onInlineAuthors: 'throw',
          onUntruncatedBlogPosts: 'ignore',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Social card used for link previews (og:image / twitter:image)
    image: 'img/ccx-social-card.png',
    navbar: {
      title: 'Severalnines CCX documentation',
      logo: {
        alt: 'CCX Logo',
        src: 'img/logo.svg',
      },
      items: [
        // All three items are plain links shown as active on every page. The
        // guides used to be doc items, which were active on every docs page
        // (both guides share one sidebar) but not on Product Updates pages.
        {
          to: '/docs/admin/Installation/',
          position: 'left',
          label: 'Admin Guide',
          activeBaseRegex: '.*',
        },
        {
          to: '/docs/user/',
          position: 'left',
          label: 'User Guide',
          activeBaseRegex: '.*',
        },
        {
          to: '/product-updates',
          position: 'left',
          label: 'Product Updates',
          activeBaseRegex: '.*',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Introduction',
              to: '/docs/user',
            },
            {
              label: 'Admin Guide',
              to: '/docs/admin/',
            },
            {
              label: 'User Guide',
              to: '/docs/user',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Stack Overflow',
              href: 'https://stackoverflow.com/questions/tagged/severalnines',
            },
            {
              label: 'Twitter',
              href: 'https://twitter.com/severalnines',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Blog',
              to: 'https://severalnines.com/blog/',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/severalnines',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Severalnines AB.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
