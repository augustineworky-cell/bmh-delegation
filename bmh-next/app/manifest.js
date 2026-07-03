export default function manifest() {
  return {
    name: 'Bansal Metal House — Delegation',
    short_name: 'BMH Delegation',
    description: 'Task and approval delegation between Anshu Bansal and the EA',
    start_url: '/tasks',
    display: 'standalone',
    background_color: '#1B1E21',
    theme_color: '#1B1E21',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
