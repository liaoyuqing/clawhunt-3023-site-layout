import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tag } from './Tag';

describe('Tag', () => {
  it('renders each tone with its own class', () => {
    const { container } = render(
      <>
        <Tag>默认</Tag>
        <Tag tone="accent">主色</Tag>
        <Tag tone="outline">描边</Tag>
      </>,
    );

    const tags = Array.from(container.querySelectorAll('.ch-tag'));
    expect(tags).toHaveLength(3);
    expect(tags[0]).toHaveClass('ch-tag--neutral');
    expect(tags[1]).toHaveClass('ch-tag--accent');
    expect(tags[2]).toHaveClass('ch-tag--outline');
  });

  it('renders a labelled dismiss button only when onDismiss is provided', async () => {
    const onDismiss = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Tag>不可关闭</Tag>);
    expect(screen.queryByRole('button')).toBeNull();

    rerender(
      <Tag tone="accent" onDismiss={onDismiss} dismissLabel="移除产业方向">
        可关闭
      </Tag>,
    );
    await user.click(screen.getByRole('button', { name: '移除产业方向' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('supports the small size', () => {
    const { container } = render(<Tag size="sm">小号</Tag>);
    expect(container.querySelector('.ch-tag')).toHaveClass('ch-tag--sm');
  });
});
