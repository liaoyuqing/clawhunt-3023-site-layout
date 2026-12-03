import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders the three variants with distinct classes', () => {
    render(
      <>
        <Button variant="primary">申请入会</Button>
        <Button variant="secondary">参观预约</Button>
        <Button variant="ghost">了解更多</Button>
      </>,
    );

    expect(screen.getByRole('button', { name: '申请入会' })).toHaveClass('ch-button--primary');
    expect(screen.getByRole('button', { name: '参观预约' })).toHaveClass('ch-button--secondary');
    expect(screen.getByRole('button', { name: '了解更多' })).toHaveClass('ch-button--ghost');
  });

  it('marks the loading state as busy and blocks interaction', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        提交中
      </Button>,
    );

    const button = screen.getByRole('button', { name: '提交中' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button.querySelector('.ch-button__spinner')).not.toBeNull();
  });

  it('does not fire onClick while disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button disabled onClick={onClick}>
        暂不可用
      </Button>,
    );

    await user.click(screen.getByRole('button', { name: '暂不可用' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('fires onClick when enabled and defaults to type=button', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>预约参观</Button>);

    const button = screen.getByRole('button', { name: '预约参观' });
    expect(button).toHaveAttribute('type', 'button');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
