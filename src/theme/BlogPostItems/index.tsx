// Wraps the blog's list of posts to add a "Subscribe via RSS" link above it on
// the product updates list (/product-updates and its /page/N pages). Tag and
// author pages reuse this component and are left unchanged.
//
// Styled with Infima's button classes only: they take precedence over the
// site's global link colour, so the link stays readable in light and dark mode
// without changes to src/css/custom.css.
import React, {type ReactNode} from 'react';
import BlogPostItems from '@theme-original/BlogPostItems';
import type BlogPostItemsType from '@theme/BlogPostItems';
import type {WrapperProps} from '@docusaurus/types';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';

type Props = WrapperProps<typeof BlogPostItemsType>;

const UPDATES_PATH = '/product-updates';

export default function BlogPostItemsWrapper(props: Props): ReactNode {
  const {pathname} = useLocation();
  const listUrl = useBaseUrl(UPDATES_PATH);
  const feedUrl = useBaseUrl(`${UPDATES_PATH}/rss.xml`);
  const path = pathname.replace(/\/$/, '');
  const isUpdatesList =
    path === listUrl || path.startsWith(`${listUrl}/page/`);

  return (
    <>
      {isUpdatesList && (
        <p className="margin-bottom--lg">
          <a
            className="button button--outline button--primary button--sm"
            href={feedUrl}
            type="application/rss+xml">
            Subscribe via RSS
          </a>
        </p>
      )}
      <BlogPostItems {...props} />
    </>
  );
}
