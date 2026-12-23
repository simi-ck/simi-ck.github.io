// 导航和按钮共用的线框图标。
const icons = {
  refresh: '<path d="M20 5v5h-5M4 19v-5h5M5 9a7.5 7.5 0 0 1 13-2l2 3M4 14l2 3a7.5 7.5 0 0 0 13-2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  out: '<path d="M5 19 19 5M6 5h13v13"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  next: '<path d="M4 12h16m-7 7 7-7-7-7"/>',
  down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  sun: '<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.7 13A9 9 0 1 1 11 3.3 7.5 7.5 0 0 0 20.7 13Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.75"/><path d="m16 16 5 5"/>',
  play: '<path d="M7 4v16l13-8Z" fill="currentColor" stroke-width="1.5"/>',
  coffee:
    '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a3 3 0 0 1 0 6h-2M7 6V3m4 3V2m4 4V3M3 21h16"/>',
  feedback:
    '<path d="M21 11.5C21 16 17 20 12 20c-1.5 0-2.8-.25-4-1l-5 2 1.4-5A8 8 0 0 1 3 11.5C3 7 7 3 12 3s9 4 9 8.5Z"/><path d="M8 10h8m-8 4h5"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
  folders: '<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9H3Z"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  github:
    '<path stroke="none" fill="currentColor" d="M12 .9A11.3 11.3 0 0 0 8.42 22.93c.57.1.78-.24.78-.54v-2.12c-3.17.7-3.84-1.35-3.84-1.35-.52-1.33-1.27-1.69-1.27-1.69-1.04-.71.07-.7.07-.7 1.16.09 1.76 1.19 1.76 1.19 1.01 1.75 2.67 1.25 3.32.96.1-.75.4-1.25.73-1.54-2.54-.28-5.2-1.26-5.2-5.61 0-1.24.44-2.26 1.18-3.06-.12-.29-.51-1.45.1-3.02 0 0 .97-.3 3.14 1.17a10.63 10.63 0 0 1 5.72 0C17.1 5.15 18.06 5.45 18.06 5.45c.62 1.57.23 2.73.11 3.02.74.8 1.19 1.82 1.19 3.06 0 4.36-2.68 5.33-5.22 5.61.42.36.78 1.06.78 2.13v3.12c0 .3.2.65.78.54A11.3 11.3 0 0 0 12 .9Z"/>',
  wechat:
    '<path fill="currentColor" stroke="none" d="M10.2 2.5C4.9 2.5 1 6 1 10c0 2.4 1.2 4.3 3.2 5.7l-.8 3.1 3.5-1.9c.8.2 1.6.4 2.5.4a6.9 6.9 0 0 1-.6-2.9c0-3.8 3.5-6.8 7.9-6.8.8 0 1.6.1 2.2.3-1-3.1-4.5-5.4-8.7-5.4ZM7 6.6a1.18 1.18 0 1 1 0 2.36 1.18 1.18 0 1 1 0-2.36Zm6.1 0a1.18 1.18 0 1 1 0 2.36 1.18 1.18 0 1 1 0-2.36ZM16.6 8.7c-3.7 0-6.8 2.6-6.8 5.8s3.1 5.8 6.8 5.8c1 0 1.8-.1 2.6-.4l2.6 1.6-.6-2.7c1.4-1.1 2.3-2.6 2.3-4.3 0-3.2-3.1-5.8-6.9-5.8Zm-2.3 3.1a1 1 0 1 1 0 2 1 1 0 1 1 0-2Zm4.7 0a1 1 0 1 1 0 2 1 1 0 1 1 0-2Z"/>',
  alipay:
    '<rect x="1" y="1" width="22" height="22" rx="5" fill="currentColor" stroke="none"/><path stroke="var(--ali-mark, white)" stroke-width="1.8" d="M5 7h13M12 4.2V10M7 10.3h9C14 17 9 20.3 5.4 18c-3.2-2 0-5.2 3.3-4.7 4.1.4 9.4 4 14.2 5"/>',
};
function icon(id) {
  return `<svg class="ico ico-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
}

const pixels = {
  chart: '<path fill="#49dfcc" d="M1 11h5v7H1zm13-9h5v16h-5z"/><path fill="#ac9bff" d="M7 7h5v11H7z"/><path fill="#aefff2" d="M1 11h5v2H1zm13-9h5v2h-5z"/><path fill="#e6dfff" d="M7 7h5v2H7z"/>',
  box: '<path d="M1 4h8v2h10v11H1z" fill="#247eae"/><path d="M1 2h7v2h10v3H2v6H1z" fill="#8feaff"/><path d="M3 7h17v4h-1v4h-1v2H1v-3h1v-4h1Z" fill="currentColor"/><path d="M3 7h17v2H3z" fill="#afffed"/>',
  pad: '<path d="M3 4h14v2h2v4h1v7h-4v-2h-2v-2H6v2H4v2H0v-7h1V6h2Z" fill="#a9a6ff"/><path d="M4 4h12v2H4z" fill="#e7d6ff"/><path fill="#241951" d="M5 6h2v2h2v2H7v2H5v-2H3V8h2zM13 9h2v2h-2zm3-2h2v2h-2z"/>',
  bot: '<path fill="#76eee2" d="M9 0h2v4H9zM0 8h2v5H0zm18 0h2v5h-2z"/><path d="M4 4h12v2h2v9h-2v2H4v-2H2V6h2Z" fill="#7cc1ff"/><path fill="#15274c" d="M4 7h12v7H4z"/><path fill="#81feff" d="M6 9h2v3H6zm6 0h2v3h-2z"/>',
  heart:
    '<path fill="#ff9498" d="M3 3h5v2h4V3h5v2h2v7h-2v2h-3v2h-2v2H8v-2H6v-2H3v-2H1V5h2z"/><path fill="#ffe5db" d="M4 5h3v2H4z"/>',
};
function pixel(id) {
  return `<svg aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges">${pixels[id]}</svg>`;
}
