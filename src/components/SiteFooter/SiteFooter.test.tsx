import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteFooter } from './SiteFooter';

describe('SiteFooter', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('takes the copyright year from the clock (fake clock 2035)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2035-03-09T10:00:00+08:00'));
    render(<SiteFooter />);
    expect(screen.getByTestId('copyright-year')).toHaveTextContent('2035');
  });

  it('follows the clock across a year boundary (fake clock 2036)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2036-01-01T00:00:05+08:00'));
    render(<SiteFooter />);
    expect(screen.getByTestId('copyright-year')).toHaveTextContent('2036');
  });

  it('renders site navigation, privacy link and filing slots', () => {
    render(<SiteFooter icp="沪 ICP 备 8888 号-1" police="沪公网安备 88888888 号" />);
    const nav = screen.getByRole('navigation', { name: '页脚导航' });
    expect(nav.querySelectorAll('a')).toHaveLength(6);
    expect(screen.getByRole('link', { name: '隐私政策' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByText(/沪 ICP 备 8888 号-1/)).toBeInTheDocument();
    expect(screen.getByText(/沪公网安备 88888888 号/)).toBeInTheDocument();
  });

  it('keeps the filing slots present when the numbers are not configured', () => {
    const { container } = render(<SiteFooter />);
    expect(container.querySelector('[data-slot="icp-filing"]')?.textContent).toContain('待配置');
    expect(container.querySelector('[data-slot="police-filing"]')?.textContent).toContain('待配置');
  });

  it('shows no phone number or email address', () => {
    const { container } = render(<SiteFooter />);
    const text = container.textContent ?? '';
    expect(text).not.toContain('@');
    expect(text).not.toMatch(/tel:/i);
    expect(text).not.toMatch(/1[3-9]\d{9}/);
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
  });
});
