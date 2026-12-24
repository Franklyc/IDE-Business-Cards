/* Card colours, plus the ink of the sheet it is proofed on. */
const THEMES = {
  dark:     { label: 'Dark', sheet: '#0a84d6', on: '#04121d', window: '#1e1e1e', bar: '#252525', tool: '#2d2d2d', number: '#858585', code: '#d4d4d4', key: '#9cdcfe', string: '#ce9178', title: '#eeeeee' },
  light:    { label: 'Light', sheet: '#ffc21a', on: '#2b1a00', window: '#ffffff', bar: '#f3f3f3', tool: '#e8e8e8', number: '#999999', code: '#333333', key: '#0000ff', string: '#a31515', title: '#333333' },
  monokai:  { label: 'Monokai', sheet: '#f92672', on: '#27020f', window: '#272822', bar: '#1e1f1c', tool: '#2d2e27', number: '#90908a', code: '#f8f8f2', key: '#a6e22e', string: '#e6db74', title: '#f8f8f2' },
  github:   { label: 'GitHub', sheet: '#1f6feb', on: '#ffffff', window: '#ffffff', bar: '#f6f8fa', tool: '#e1e4e8', number: '#979daa', code: '#24292e', key: '#005cc5', string: '#032f62', title: '#24292e' },
  tomorrow: { label: 'Tomorrow Night', sheet: '#b5bd68', on: '#16180b', window: '#1d1f21', bar: '#282a2e', tool: '#373b41', number: '#969896', code: '#c5c8c6', key: '#81a2be', string: '#b5bd68', title: '#c5c8c6' },
  dracula:  { label: 'Dracula', sheet: '#bd93f9', on: '#1c0f33', window: '#282a36', bar: '#343746', tool: '#44475a', number: '#6272a4', code: '#f8f8f2', key: '#50fa7b', string: '#f1fa8c', title: '#f8f8f2' }
};
const TOOL_ICONS = [
  'M6 2h8l5 5v15H6zM14 2v5h5', 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7',
  'M2 5h7l2 3h11v12H2z', 'M2 4h20v16H2zM2 17l6-6 5 5 3-3 6 5M16 8.500h.01'
];
