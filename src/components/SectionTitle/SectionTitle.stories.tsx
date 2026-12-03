import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionTitle } from './SectionTitle';
import { Button } from '../Button/Button';

const meta = {
  title: 'Components/SectionTitle',
  component: SectionTitle,
  parameters: { layout: 'padded' },
  args: {
    title: '可预约的空间与服务',
    eyebrow: '空间',
    description: '标题、说明与操作区在同一行内对齐，窄视口自动换行。',
  },
} satisfies Meta<typeof SectionTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  args: { action: <Button variant="ghost">全部空间</Button> },
};

export const Centered: Story = {
  args: { align: 'center', description: '居中对齐用于活动与产业方向的段落标题。' },
};

export const LevelOne: Story = {
  args: { level: 1, title: '把会员空间变成资源连接的节点' },
};
