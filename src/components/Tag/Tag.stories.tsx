import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag } from './Tag';

const meta = {
  title: 'Components/Tag',
  component: Tag,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Neutral: Story = { args: { children: '默认' } };

export const Accent: Story = { args: { tone: 'accent', children: '主色' } };

export const Outline: Story = { args: { tone: 'outline', children: '描边' } };

export const Dismissible: Story = {
  args: { tone: 'accent', children: '可关闭', onDismiss: () => {} },
};

export const Small: Story = { args: { size: 'sm', children: '小号' } };
