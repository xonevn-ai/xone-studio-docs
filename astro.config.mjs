// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Published on GitHub Pages at https://xonevn-ai.github.io/xone-studio-docs/. The app opens
// pages as base + ("vi/" or "") + page + "/" (Xone-Studio-Desktop: src/managed/Nota.App/NotaDocs.cs,
// ManualLanguage.cs), so English stays at the root and Vietnamese under /vi/.
// BASE_PATH overrides the base, e.g. BASE_PATH=/ for a local preview at the root.
const base = process.env.BASE_PATH ?? '/xone-studio-docs';

/** Vietnamese sidebar labels, by the English label. They follow the app's Vietnamese interface. */
const vi = {
  'Start here': 'Bắt đầu',
  Basics: 'Cơ bản',
  Views: 'Các khung',
  Editing: 'Chỉnh sửa',
  Devices: 'Thiết bị',
  Instruments: 'Nhạc cụ',
  'Audio effects': 'Hiệu ứng âm thanh',
  'MIDI effects': 'Hiệu ứng MIDI',
  Racks: 'Rack',
  'Plug-ins': 'Plug-in',
  'Browser & library': 'Browser và thư viện',
  'Controllers & Remote': 'Bộ điều khiển và Remote',
  AI: 'AI',
  Export: 'Xuất',
  Settings: 'Cài đặt',
  Reference: 'Tra cứu',
};

/** A sidebar group whose pages come from one directory, labelled in both languages. */
const group = (label, directory, extra = {}) => ({
  label,
  translations: { vi: vi[label] },
  items: [{ autogenerate: { directory } }],
  ...extra,
});

export default defineConfig({
  site: 'https://xonevn-ai.github.io',
  base,
  trailingSlash: 'ignore',
  integrations: [
    starlight({
      title: 'XONE Studio',
      description: 'The XONE Studio user manual — a free music program from XONE for macOS, Windows and Linux.',
      logo: {
        dark: './src/assets/logo-dark.svg',
        light: './src/assets/logo-light.svg',
        alt: 'XONE Studio',
      },
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      // Keep `label` first in each entry: the app's manual-index builder reads the locales from here.
      locales: {
        root: { label: 'English', lang: 'en' },
        vi: { label: 'Tiếng Việt', lang: 'vi' },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/xonevn-ai' },
        { icon: 'external', label: 'xone.vn', href: 'https://xone.vn' },
      ],
      editLink: { baseUrl: 'https://github.com/xonevn-ai/xone-studio-docs/edit/main/' },
      lastUpdated: true,
      customCss: ['./src/styles/fonts.css', './src/styles/studio.css'],
      components: { ThemeSelect: './src/components/ThemeToggle.astro' },
      // Browser chrome in the header's tone; ThemeToggle switches it with the site theme.
      head: [{ tag: 'meta', attrs: { name: 'theme-color', content: '#2b2d31' } }],
      sidebar: [
        group('Start here', 'start-here'),
        group('Basics', 'basics'),
        group('Views', 'views'),
        group('Editing', 'editing'),
        {
          label: 'Devices',
          translations: { vi: vi.Devices },
          items: [
            { slug: 'devices' },
            { slug: 'devices/custom-devices' },
            group('Instruments', 'devices/instruments', { collapsed: true }),
            group('Audio effects', 'devices/audio-effects', { collapsed: true }),
            group('MIDI effects', 'devices/midi-effects', { collapsed: true }),
            group('Racks', 'devices/racks', { collapsed: true }),
          ],
        },
        group('Plug-ins', 'plugins'),
        group('Browser & library', 'library'),
        group('Controllers & Remote', 'control'),
        group('AI', 'ai'),
        group('Export', 'export'),
        group('Settings', 'preferences', { collapsed: true }),
        group('Reference', 'reference'),
      ],
    }),
  ],
});
