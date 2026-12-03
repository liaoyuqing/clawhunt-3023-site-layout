import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SectionTitle } from './SectionTitle';

describe('SectionTitle', () => {
  it('renders an h2 by default and h1 when level is 1', () => {
    const { container, rerender } = render(<SectionTitle title="空间" />);
    expect(container.querySelector('h2')).not.toBeNull();

    rerender(<SectionTitle level={1} title="会员空间平台" />);
    expect(container.querySelector('h1')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: '会员空间平台' })).toBeInTheDocument();
  });

  it('renders eyebrow, description and action', () => {
    render(
      <SectionTitle
        eyebrow="产业方向"
        title="资源连接"
        description="把会员需求与产业资源对上"
        action={<button type="button">全部</button>}
      />,
    );

    expect(screen.getByText('产业方向')).toBeInTheDocument();
    expect(screen.getByText('把会员需求与产业资源对上')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '全部' })).toBeInTheDocument();
  });

  it('applies the center alignment class', () => {
    const { container } = render(<SectionTitle align="center" title="活动" />);
    expect(container.querySelector('.ch-section-title')).toHaveClass('ch-section-title--center');
  });
});
