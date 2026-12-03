import type { Meta, StoryObj } from '@storybook/react-vite';
import { SiteFooter } from './SiteFooter';

const meta = {
  title: 'Components/SiteFooter',
  component: SiteFooter,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SiteFooter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 备案号未配置时的默认状态：显示待配置，版权年份取当前年 */
export const Default: Story = {};

/** 备案号已配置时的状态 */
export const WithFiling: Story = {
  args: { icp: '沪 ICP 备 8888 号-1', police: '沪公网安备 88888888 号' },
};
