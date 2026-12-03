import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteHeader } from './SiteHeader';

const meta = {
  title: 'Components/SiteHeader',
  component: SiteHeader,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 宽视口：6 项主导航平铺，当前页「空间」高亮 */
export const DesktopActive: Story = { args: { currentId: 'space' } };

/** 375px 窄视口：导航收起为汉堡按钮 */
export const MobileClosed: Story = { args: { currentId: 'space' } };

/** 375px 窄视口：点击汉堡后展开的纵向菜单 */
export const MobileOpen: Story = { args: { currentId: 'space', defaultOpen: true } };
