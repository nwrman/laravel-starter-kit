import { router } from '@inertiajs/react';
import { fireEvent } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

// For tests that render Inertia's real Link (`vi.mock('@inertiajs/react', async (importOriginal)
// => importOriginal())`). Never import this from the setup file: it must resolve the router the
// test file mocks, not the suite's stand-in.

export type PrefetchSpy = ReturnType<typeof spyOnPrefetch>;

/** Records every prefetch and sends none. */
export function spyOnPrefetch() {
  return vi.spyOn(router, 'prefetch').mockImplementation(() => {});
}

/** Every URL prefetched so far, in order. */
export function prefetchedUrls(prefetch: PrefetchSpy): unknown[] {
  return prefetch.mock.calls.map(([url]) => url);
}

/**
 * Hovers `subject`, then `control` (a link that prefetches on hover), and waits until the control
 * has been prefetched `controlPrefetches` times. Inertia gives every hover prefetch the same
 * delay, so by then any hover prefetch the subject was going to send has been sent too. The
 * control's hover is a bare `mouseover`, not `user.hover`: moving the pointer would leave the
 * subject, and Inertia cancels a pending hover prefetch on leave.
 */
export async function hoverThenControl(
  user: UserEvent,
  prefetch: PrefetchSpy,
  subject: Element,
  control: HTMLAnchorElement,
  controlPrefetches = 1,
): Promise<void> {
  const controlUrl = control.getAttribute('href');

  await user.hover(subject);
  fireEvent.mouseOver(control);
  await vi.waitFor(() =>
    expect(prefetch.mock.calls.filter(([url]) => url === controlUrl)).toHaveLength(
      controlPrefetches,
    ),
  );
}
