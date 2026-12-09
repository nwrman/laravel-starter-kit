import { router } from '@inertiajs/react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { AppLink } from './app-link';

// The real Link, not the suite's plain-<a> stand-in: these tests are about what the link
// does on a hover, on mount and on a click (a prefetch, an instant visit).
vi.mock('@inertiajs/react', async (importOriginal) => importOriginal());

/** Makes the screen report whether its primary pointer can hover. */
function pointerCanHover(canHover: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === '(hover: none)' ? !canHover : false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

/**
 * Renders `subject` beside a control link that prefetches both on mount and on hover, hovers
 * the subject and then the control, and waits for the control's hover prefetch. Inertia
 * schedules both hover prefetches with the same delay, and both mount prefetches with the
 * same zero timeout, so by then any prefetch the subject was going to send has been sent.
 * The control's hover is a bare `mouseover`, not `user.hover`: moving the pointer would
 * leave the subject, and Inertia cancels a pending hover prefetch on leave.
 * Returns every URL prefetched, in order.
 */
async function prefetchesAfterHovering(subject: ReactElement, subjectName: RegExp) {
  const prefetch = vi.spyOn(router, 'prefetch').mockImplementation(() => {});
  const user = userEvent.setup();
  render(
    <>
      {subject}
      <AppLink href="/control" instant={false} prefetch={['mount', 'hover']}>
        Control
      </AppLink>
    </>,
  );

  await vi.waitFor(() => expect(prefetch).toHaveBeenCalled());
  await user.hover(screen.getByText(subjectName));
  fireEvent.mouseOver(screen.getByRole('link', { name: 'Control' }));
  await vi.waitFor(() =>
    expect(prefetch.mock.calls.filter(([url]) => url === '/control')).toHaveLength(2),
  );

  return prefetch.mock.calls.map(([url]) => url);
}

describe('AppLink', () => {
  describe('a page link, on a screen that hovers', () => {
    beforeEach(() => pointerCanHover(true));

    it('prefetches its page when the pointer rests on it, and not on mount', async () => {
      const prefetched = await prefetchesAfterHovering(
        <AppLink href="/projects" instant="projects/index">
          Proyectos
        </AppLink>,
        /Proyectos/,
      );

      expect(prefetched).toEqual(['/control', '/projects', '/control']);
    });

    it('does not prefetch when told not to', async () => {
      const prefetched = await prefetchesAfterHovering(
        <AppLink href="/settings/security" instant={false} prefetch={false}>
          Seguridad
        </AppLink>,
        /Seguridad/,
      );

      expect(prefetched).toEqual(['/control', '/control']);
    });
  });

  describe('a page link, on a screen that cannot hover', () => {
    beforeEach(() => pointerCanHover(false));

    it('prefetches its page as soon as it mounts', async () => {
      const prefetch = vi.spyOn(router, 'prefetch').mockImplementation(() => {});
      render(
        <AppLink href={{ url: '/team', method: 'get' }} instant="team/index">
          Equipo
        </AppLink>,
      );

      await vi.waitFor(() => expect(prefetch).toHaveBeenCalledTimes(1));
      expect(prefetch.mock.calls[0][0]).toBe('/team');
    });

    it('does not prefetch on mount when told to wait for a hover, as a list row does', async () => {
      const prefetch = vi.spyOn(router, 'prefetch').mockImplementation(() => {});
      render(
        <>
          <AppLink href="/projects/1" instant={false} prefetch="hover">
            Proyecto Alfa
          </AppLink>
          <AppLink href="/control" instant={false}>
            Control
          </AppLink>
        </>,
      );

      await vi.waitFor(() => expect(prefetch).toHaveBeenCalled());
      expect(prefetch.mock.calls.map(([url]) => url)).toEqual(['/control']);
    });
  });

  it.each([
    ['names a page: an instant visit to it', 'projects/index', 'projects/index'],
    ['is false: a plain visit', false, null],
  ] as const)('visits on a click; when instant %s', async (_case, instant, component) => {
    pointerCanHover(true);
    const visit = vi.spyOn(router, 'visit').mockImplementation(() => {});
    render(
      <AppLink href="/projects" instant={instant}>
        Proyectos
      </AppLink>,
    );

    await userEvent.setup().click(screen.getByRole('link', { name: 'Proyectos' }));

    expect(visit).toHaveBeenCalledTimes(1);
    expect(visit.mock.calls[0][0]).toBe('/projects');
    expect(visit.mock.calls[0][1]).toMatchObject({ method: 'get', component });
  });

  describe('an action link (a method other than GET)', () => {
    it.each([
      [
        'a Wayfinder route, on a screen that hovers',
        true,
        <AppLink key="route" href={{ url: '/logout', method: 'post' }}>
          Cerrar sesión
        </AppLink>,
      ],
      [
        'a method prop, on a screen that cannot hover',
        false,
        <AppLink key="prop" href="/logout" method="post">
          Cerrar sesión
        </AppLink>,
      ],
    ])('from %s never prefetches', async (_case, canHover, link) => {
      pointerCanHover(canHover);

      const prefetched = await prefetchesAfterHovering(link, /Cerrar sesión/);

      expect(prefetched).toEqual(['/control', '/control']);
    });

    it('renders a button that sends its method on a click', async () => {
      const visit = vi.spyOn(router, 'visit').mockImplementation(() => {});
      render(<AppLink href={{ url: '/logout', method: 'post' }}>Cerrar sesión</AppLink>);

      await userEvent.setup().click(screen.getByRole('button', { name: 'Cerrar sesión' }));

      expect(visit).toHaveBeenCalledTimes(1);
      expect(visit.mock.calls[0][0]).toBe('/logout');
      expect(visit.mock.calls[0][1]).toMatchObject({ method: 'post', component: null });
    });
  });

  it('refuses at compile time a page link without instant, and an action with instant or prefetch', () => {
    // The assertion here is `tsc` (the types gate): each line below must fail to type-check,
    // or its expect-error directive becomes the error. The runtime check only counts them.
    const refused = [
      // @ts-expect-error a link to a page must decide instant
      <AppLink key="1" href="/projects" />,
      // @ts-expect-error so must one given a GET route
      <AppLink key="2" href={{ url: '/projects', method: 'get' }} />,
      // @ts-expect-error an action opens no page, so it takes no instant
      <AppLink key="3" href={{ url: '/logout', method: 'post' }} instant={false} />,
      // @ts-expect-error an action cannot be prefetched
      <AppLink key="4" href="/logout" method="post" prefetch />,
    ];

    expect(refused).toHaveLength(4);
  });
});
