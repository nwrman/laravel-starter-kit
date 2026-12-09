import type { LucideIcon } from 'lucide-react';
import type { PageLinkProps } from '@/components/app-link';

export type BreadcrumbItem = {
  title: string;
  href: PageLinkProps['href'];
  /** Whether the crumb's link is an instant visit: see AppLink's `instant`. */
  instant: PageLinkProps['instant'];
};

export type NavItem = {
  title: string;
  href: PageLinkProps['href'];
  icon?: LucideIcon | null;
  isActive?: boolean;
  /** Whether the item's link is an instant visit: see AppLink's `instant`. */
  instant: PageLinkProps['instant'];
};

export type NavGroup = {
  title: string;
  icon?: LucideIcon | null;
  items: NavItem[];
};

export type SidebarNavEntry = NavItem | NavGroup;
