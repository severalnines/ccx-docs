// Product Updates (blog) layout, replacing Docusaurus's default BlogLayout so
// blog pages share the docs pages' structure: a full-height left sidebar with
// the same items as the docs sidebar (Admin Guide, User Guide, Product Updates),
// breadcrumbs above the content, and the table of contents on the right.
//
// Markup reuses Infima's menu and breadcrumbs classes, the same ones the docs
// pages render, so items look the same without extra styles. styles.module.css
// copies the docs layout's sizing (sidebar width, border, sticky sidebar) and
// only applies to blog pages.
import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useLocation} from '@docusaurus/router';
import {useWindowSize} from '@docusaurus/theme-common';
import {useVisibleBlogSidebarItems} from '@docusaurus/plugin-content-blog/client';
import type {BlogSidebar as BlogSidebarData} from '@docusaurus/plugin-content-blog';
import BlogSidebar from '@theme/BlogSidebar';
import IconHome from '@theme/Icon/Home';
import type {Props} from '@theme/BlogLayout';
import styles from './styles.module.css';

const UPDATES_PATH = '/product-updates';

// Same targets as the Admin Guide and User Guide items in the navbar.
const GUIDE_LINKS = [
  {label: 'Admin Guide', to: '/docs/admin/Installation/'},
  {label: 'User Guide', to: '/docs/user/'},
];

function DocsStyleSidebar({sidebar}: {sidebar: BlogSidebarData}): ReactNode {
  const items = useVisibleBlogSidebarItems(sidebar.items);
  return (
    <aside className={styles.sidebarContainer}>
      <div className={styles.sidebarViewport}>
        <div className={styles.sidebar}>
          <nav
            aria-label="Docs sidebar"
            className={clsx('menu thin-scrollbar', styles.menu)}>
            <ul className="theme-doc-sidebar-menu menu__list">
              {GUIDE_LINKS.map((guide) => (
                <li
                  key={guide.to}
                  className="theme-doc-sidebar-item-link menu__list-item">
                  <Link className="menu__link" to={guide.to}>
                    {guide.label}
                  </Link>
                </li>
              ))}
              <li className="theme-doc-sidebar-item-category menu__list-item">
                <div className="menu__list-item-collapsible">
                  <Link
                    className="menu__link menu__link--sublist menu__link--active"
                    to={UPDATES_PATH}>
                    {sidebar.title}
                  </Link>
                </div>
                <ul className="menu__list">
                  {items.map((item) => (
                    <li
                      key={item.permalink}
                      className="theme-doc-sidebar-item-link menu__list-item">
                      <Link
                        isNavLink
                        className="menu__link"
                        activeClassName="menu__link--active"
                        to={item.permalink}>
                        {item.title}
                      </Link>
                    </li>
                  ))}
                  {/* The sidebar lists the newest posts only (blogSidebarCount);
                      the archive lists all of them. */}
                  <li className="theme-doc-sidebar-item-link menu__list-item">
                    <Link className="menu__link" to={`${UPDATES_PATH}/archive`}>
                      Archive
                    </Link>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </aside>
  );
}

function Breadcrumbs({sidebar}: {sidebar?: BlogSidebarData}): ReactNode {
  const {pathname} = useLocation();
  const homeUrl = useBaseUrl('/');
  const listUrl = useBaseUrl(UPDATES_PATH);
  const path = pathname.replace(/\/$/, '');
  const isList = path === listUrl || path.startsWith(`${listUrl}/page/`);
  const post = sidebar?.items.find(
    (item) => item.permalink.replace(/\/$/, '') === path,
  );

  return (
    <nav
      className={clsx('theme-doc-breadcrumbs', styles.breadcrumbs)}
      aria-label="Breadcrumbs">
      <ul className="breadcrumbs">
        <li className="breadcrumbs__item">
          <Link aria-label="Home page" className="breadcrumbs__link" href={homeUrl}>
            <IconHome className={styles.breadcrumbHomeIcon} />
          </Link>
        </li>
        <li
          className={clsx('breadcrumbs__item', {
            'breadcrumbs__item--active': isList,
          })}>
          {isList ? (
            <span className="breadcrumbs__link">{sidebar?.title}</span>
          ) : (
            <Link className="breadcrumbs__link" to={UPDATES_PATH}>
              {sidebar?.title}
            </Link>
          )}
        </li>
        {post && (
          <li className="breadcrumbs__item breadcrumbs__item--active">
            <span className="breadcrumbs__link">{post.title}</span>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default function BlogLayout(props: Props): ReactNode {
  const {sidebar, toc, children, ...layoutProps} = props;
  const windowSize = useWindowSize();
  const hasSidebar = !!sidebar && sidebar.items.length > 0;

  return (
    <Layout {...layoutProps}>
      <div className={styles.wrapper}>
        <div className={styles.root}>
          {hasSidebar &&
            (windowSize === 'mobile' ? (
              // On small screens, keep Docusaurus's own blog sidebar, which
              // moves into the navbar menu like the docs sidebar does.
              <BlogSidebar sidebar={sidebar} />
            ) : (
              <DocsStyleSidebar sidebar={sidebar} />
            ))}
          <main className={styles.mainContainer}>
            <div className="container padding-top--md padding-bottom--lg">
              <div className="row">
                <div className={clsx('col', styles.contentCol)}>
                  <Breadcrumbs sidebar={sidebar} />
                  {children}
                </div>
                {toc && <div className="col col--3">{toc}</div>}
              </div>
            </div>
          </main>
        </div>
      </div>
    </Layout>
  );
}
