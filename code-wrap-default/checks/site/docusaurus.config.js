// Minimal Docusaurus site for the code-wrap checks. WRAP_CHECK_CONFIG=on sets the new
// theme option; anything else leaves the theme config as stock (no prism.wordWrap at all).
const on = process.env.WRAP_CHECK_CONFIG === 'on';

module.exports = {
  title: 'Acme Demo Docs',
  url: 'https://docs.example.test',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  i18n: {defaultLocale: 'en', locales: ['en']},
  presets: [
    [
      'classic',
      {
        docs: {routeBasePath: '/', sidebarPath: false},
        blog: false,
        pages: false,
      },
    ],
  ],
  themeConfig: {
    colorMode: {defaultMode: 'light', disableSwitch: true},
    navbar: {title: 'Acme Demo Docs', items: []},
    ...(on ? {prism: {wordWrap: true}} : {}),
  },
};
