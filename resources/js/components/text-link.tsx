import { AppLink, type AppLinkProps } from '@/components/app-link';
import { cn } from '@/lib/utils';

export default function TextLink({ className = '', children, ...props }: AppLinkProps) {
  return (
    <AppLink
      className={cn(
        'text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current!',
        className,
      )}
      {...props}
    >
      {children}
    </AppLink>
  );
}
