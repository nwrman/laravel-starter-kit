import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hoverThenControl, prefetchedUrls, spyOnPrefetch } from '@/testing/prefetch';
import SettingsLayout from './layout';

// The real Link, not the suite's plain-<a> stand-in: the test is about which links prefetch.
vi.mock('@inertiajs/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@inertiajs/react')>()),
  usePage: () => ({ props: {}, url: '/settings/profile', component: 'user-profile/edit' }),
}));

describe('SettingsLayout', () => {
  it('never prefetches Seguridad, which sits behind password.confirm', async () => {
    const prefetch = spyOnPrefetch();
    render(<SettingsLayout>Contenido</SettingsLayout>);

    // Perfil is the control: once its hover prefetch is out, Seguridad's would be too.
    await hoverThenControl(
      userEvent.setup(),
      prefetch,
      screen.getByRole('button', { name: 'Seguridad' }),
      screen.getByRole('button', { name: 'Perfil' }) as HTMLAnchorElement,
    );

    expect(prefetchedUrls(prefetch)).toEqual(['/settings/profile']);
  });
});
