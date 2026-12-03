import type { Preview } from '@storybook/react-vite';
import '../src/styles/tokens.css';
import '../src/styles/global.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    options: { storySort: { order: ['Components', ['SiteHeader', 'SiteFooter', 'Button', 'Card', 'SectionTitle', 'Tag']] } },
  },
};

export default preview;
