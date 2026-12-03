import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: { layout: 'centered' },
  args: { children: '申请入会' },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: 'primary' } };

export const Secondary: Story = { args: { variant: 'secondary', children: '参观预约' } };

export const Ghost: Story = { args: { variant: 'ghost', children: '了解更多' } };

export const Loading: Story = { args: { loading: true, children: '提交中' } };

export const Disabled: Story = { args: { disabled: true, children: '暂不可用' } };
