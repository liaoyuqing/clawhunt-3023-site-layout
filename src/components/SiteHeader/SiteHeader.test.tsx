import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteHeader } from './SiteHeader';

const ORIGINAL_WIDTH = window.innerWidth;

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
}

describe('SiteHeader', () => {
  beforeEach(() => {
    setViewportWidth(1280);
  });

  afterEach(() => {
    setViewportWidth(ORIGINAL_WIDTH);
  });

  it('renders the six primary navigation items', () => {
    render(<SiteHeader />);
    const nav = screen.getByRole('navigation', { name: '主导航' });
    const labels = within(nav).getAllByRole('link').map((link) => link.textContent);
    expect(labels).toEqual(['关于', '空间', '活动', '产业方向', '参观预约', '申请入会']);
  });

  it('highlights the current page and leaves the others plain', () => {
    render(<SiteHeader currentId="events" />);
    expect(screen.getByRole('link', { name: '活动' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '活动' })).toHaveAttribute('data-active', 'true');
    expect(screen.getByRole('link', { name: '关于' })).not.toHaveAttribute('aria-current');
  });

  it('keeps the inline navigation visible from 992px upwards', () => {
    setViewportWidth(992);
    render(<SiteHeader />);
    const panel = document.getElementById('site-nav-panel');
    expect(panel).not.toBeNull();
    expect(panel).not.toHaveAttribute('hidden');
    expect(panel).toHaveAttribute('aria-label', '主导航');
  });

  it('at 375px: the hamburger opens the panel and Escape closes it', async () => {
    setViewportWidth(375);
    const user = userEvent.setup();
    render(<SiteHeader />);

    const toggle = screen.getByTestId('nav-toggle');
    const panel = document.getElementById('site-nav-panel');
    expect(panel).toHaveAttribute('hidden');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'site-nav-panel');
    expect(toggle).toHaveAttribute('aria-label', '打开主导航');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAttribute('aria-label', '关闭主导航');
    expect(panel).not.toHaveAttribute('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('hidden');
    expect(toggle).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('ignores other keys while the panel is open', async () => {
    setViewportWidth(375);
    const user = userEvent.setup();
    render(<SiteHeader />);
    const toggle = screen.getByTestId('nav-toggle');

    await user.click(toggle);
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes the panel after a navigation item is chosen on a narrow viewport', async () => {
    setViewportWidth(375);
    const onNavigate = vi.fn();
    const user = userEvent.setup();
    render(
      <SiteHeader
        onNavigate={onNavigate}
        items={[
          { id: 'about', label: '关于', href: '#about' },
          { id: 'space', label: '空间', href: '#space' },
        ]}
      />,
    );

    const toggle = screen.getByTestId('nav-toggle');
    await user.click(toggle);
    await user.click(screen.getByRole('link', { name: '空间' }));
    expect(onNavigate).toHaveBeenCalledWith({ id: 'space', label: '空间', href: '#space' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('collapses an open panel when the viewport widens', async () => {
    setViewportWidth(375);
    const user = userEvent.setup();
    render(<SiteHeader />);
    const toggle = screen.getByTestId('nav-toggle');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    setViewportWidth(1280);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('site-nav-panel')).not.toHaveAttribute('hidden');
  });
});
