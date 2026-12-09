import { router } from '@inertiajs/react';
import { LogOut, Settings } from 'lucide-react';
import { AppLink } from '@/components/app-link';
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/user-profile';
import type { User } from '@/types';

type Props = {
  user: User;
};

export function UserMenuContent({ user }: Props) {
  const cleanup = useMobileNavigation();

  const handleLogout = () => {
    cleanup();
    router.flushAll();
  };

  return (
    <>
      <DropdownMenuGroup>
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <UserInfo user={user} showEmail={true} />
          </div>
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem
          render={<AppLink href={edit()} instant={false} onClick={cleanup} />}
          className="w-full cursor-pointer"
        >
          <Settings className="mr-2" />
          Configuración
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        render={
          <AppLink href={logout()} as="button" onClick={handleLogout} data-test="logout-button" />
        }
        nativeButton={true}
        className="w-full cursor-pointer"
      >
        <LogOut className="mr-2" />
        Cerrar sesión
      </DropdownMenuItem>
    </>
  );
}
