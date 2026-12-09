import { router } from '@inertiajs/react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SettingsLayout from './layout';

// The real Link, not the suite's plain-<a> stand-in: the test is about which links prefetch.
vi.mock('@inertiajs/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@inertiajs/react')>()),
  usePage: () => ({ props: {}, url: '/settings/profile', component: 'user-profile/edit' }),
}));

describe('SettingsLayout', () => {
  it('prefetches Perfil on hover but never Seguridad, which sits behind password.confirm', async () => {
    const prefetch = vi.spyOn(router, 'prefetch').mockImplementation(() => {});
    render(<SettingsLayout>Contenido</SettingsLayout>);

    await userEvent.setup().hover(screen.getByRole('button', { name: 'Seguridad' }));
    // Perfil is the control: Inertia gives both hovers the same delay, so once Perfil's
    // prefetch has gone out, Seguridad's would have too. A bare mouseover keeps the pointer
    // on Seguridad, since leaving a link cancels its pending prefetch.
    fireEvent.mouseOver(screen.getByRole('button', { name: 'Perfil' }));
    await vi.waitFor(() => expect(prefetch).toHaveBeenCalled());

    expect(prefetch.mock.calls.map(([url]) => url)).toEqual(['/settings/profile']);
  });
});
