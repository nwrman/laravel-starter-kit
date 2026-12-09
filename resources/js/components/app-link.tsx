// The one file allowed to import Inertia's Link: every other link goes through AppLink.
import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';

type InertiaLinkComponentProps = ComponentProps<typeof Link>;

/** The methods that fetch a page, the only ones Inertia lets a link prefetch. */
type PageMethod = 'get' | 'query';
type ActionMethod = 'post' | 'put' | 'patch' | 'delete';

type SharedProps = Omit<InertiaLinkComponentProps, 'href' | 'method' | 'component' | 'instant'>;

/** A Wayfinder route (or any url/method pair) that fetches a page. */
export type PageRoute = { url: string; method: PageMethod };

/** A Wayfinder route that sends something, such as `logout()`. */
export type ActionRoute = { url: string; method: ActionMethod };

/** A link that opens a page: it prefetches, and it says whether it is an instant visit. */
export type PageLinkProps = SharedProps & {
  href: string | PageRoute;
  method?: PageMethod;
  /**
   * The page component the link opens (`"projects/index"`) for an instant visit: the page
   * draws at once with the shared props, then fills in. Only a panel page or an empty form
   * can (docs/adr/0019). `false` for a record or a filled form, which must not draw empty.
   */
  instant: string | false;
};

/** A link that sends something other than GET: an action, not a page. It never prefetches. */
export type ActionLinkProps = Omit<SharedProps, 'prefetch' | 'cacheFor' | 'cacheTags'> & {
  instant?: never;
  prefetch?: never;
} & ({ href: ActionRoute; method?: never } | { href: string; method: ActionMethod });

export type AppLinkProps = ActionLinkProps | PageLinkProps;

/**
 * Prefetch on hover where there is a pointer that hovers, and as soon as the link mounts
 * where there is none (phones), so a tap finds the page already fetched.
 */
function defaultPrefetch(): 'hover' | 'mount' {
  if (typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches) {
    return 'mount';
  }

  return 'hover';
}

function isAction(props: AppLinkProps): props is ActionLinkProps {
  const method = typeof props.href === 'string' ? props.method : props.href.method;

  return method !== undefined && method !== 'get' && method !== 'query';
}

/**
 * Inertia's Link with the app's defaults: a page link prefetches unless `prefetch={false}`,
 * and must decide `instant`; a link that sends something takes no `instant` and never
 * prefetches, since Inertia refuses to prefetch anything but GET.
 */
export function AppLink(props: AppLinkProps) {
  if (isAction(props)) {
    return <Link {...props} prefetch={false} />;
  }

  const { instant, prefetch = defaultPrefetch(), ...rest } = props;

  return <Link {...rest} component={instant === false ? undefined : instant} prefetch={prefetch} />;
}
