import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('renders body, media and footer slots', () => {
    const { container } = render(
      <Card media={<div data-testid="media" />} footer={<span>页脚操作</span>}>
        <h3>路演厅 A</h3>
      </Card>,
    );

    expect(container.querySelector('.ch-card__media')).not.toBeNull();
    expect(screen.getByTestId('media')).toBeInTheDocument();
    expect(screen.getByText('页脚操作')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '路演厅 A' })).toBeInTheDocument();
  });

  it('is focusable only when interactive', () => {
    const { container, rerender } = render(<Card>静态卡片</Card>);
    const plain = container.querySelector('.ch-card');
    expect(plain).not.toHaveAttribute('tabindex');

    rerender(<Card interactive>可交互卡片</Card>);
    const active = container.querySelector('.ch-card');
    expect(active).toHaveAttribute('tabindex', '0');
    expect(active).toHaveAttribute('data-interactive', 'true');
  });

  it('supports the muted tone and a list element', () => {
    const { container } = render(<Card as="li" tone="muted">列表卡片</Card>);
    const card = container.querySelector('.ch-card');
    expect(card?.tagName).toBe('LI');
    expect(card).toHaveClass('ch-card--muted');
  });
});
