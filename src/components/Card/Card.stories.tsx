import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Tag } from '../Tag/Tag';

const meta = {
  title: 'Components/Card',
  component: Card,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <h3 style={{ margin: 0 }}>路演厅 A</h3>
        <p style={{ margin: 0 }}>420 平方米 · 可容纳 120 人</p>
      </>
    ),
  },
};

export const WithMedia: Story = {
  args: {
    media: <div style={{ height: 132 }} />,
    children: (
      <>
        <h3 style={{ margin: 0 }}>洽谈区 B</h3>
        <p style={{ margin: 0 }}>86 平方米 · 可容纳 16 人</p>
      </>
    ),
    footer: <Tag tone="accent">会员专享</Tag>,
  },
};

export const Interactive: Story = {
  args: {
    interactive: true,
    tone: 'muted',
    children: <p style={{ margin: 0 }}>可聚焦、可悬停的卡片，用于空间与活动列表。</p>,
  },
};
