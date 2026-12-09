import { ShieldCheckIcon, UserIcon } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { AppLink } from '@/components/app-link';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editSecurity } from '@/routes/security';
import { edit } from '@/routes/user-profile';
import type { NavItem } from '@/types';

/**
 * `prefetch: false` for a page behind `password.confirm`: a prefetch there would record it as
 * the session's intended URL, and a later confirmation would land on it unasked.
 */
const sidebarNavItems: (NavItem & { prefetch?: false })[] = [
  {
    title: 'Perfil',
    href: edit(),
    instant: false,
    icon: UserIcon,
  },
  {
    title: 'Seguridad',
    href: editSecurity(),
    instant: false,
    prefetch: false,
    icon: ShieldCheckIcon,
  },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
  const { isCurrentOrParentUrl } = useCurrentUrl();

  // When server-side rendering, we only render the layout on the client...
  if (typeof window === 'undefined') {
    return null;
  }

  return (
    <div className="px-4 py-6">
      <Heading title="Configuración" description="Administra tu perfil y configuración de cuenta" />

      <div className="flex flex-col lg:flex-row lg:space-x-12">
        <aside className="w-full max-w-xl lg:w-48">
          <nav className="flex flex-col space-y-1 space-x-0" aria-label="Settings">
            {sidebarNavItems.map((item, index) => (
              <Button
                key={`${toUrl(item.href)}-${index}`}
                size="sm"
                variant="ghost"
                nativeButton={false}
                render={
                  <AppLink href={item.href} instant={item.instant} prefetch={item.prefetch} />
                }
                className={cn('w-full justify-start', {
                  'bg-muted': isCurrentOrParentUrl(item.href),
                })}
              >
                {item.icon && <item.icon className="h-4 w-4" />}
                {item.title}
              </Button>
            ))}
          </nav>
        </aside>

        <Separator className="my-6 lg:hidden" />

        <div className="flex-1 md:max-w-2xl">
          <section className="max-w-xl space-y-12">{children}</section>
        </div>
      </div>
    </div>
  );
}
