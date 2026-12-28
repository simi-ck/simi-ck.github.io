// 导航和按钮共用的线框图标。
const icons = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-12 5 2 2 4-4"/>',
  magic: '<path d="m10 5 2.2 6 5.8 2-5.8 2.2L10 21l-2.2-5.8L2 13l5.8-2zm8-3v6m-3-3h6m-2 12v4m-2-2h4"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5 19 5-5 2 2 5-6 4 4"/>',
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
  arm: '<path d="M3 21h10M6 21v-6m4 0v6m-4-11 4-5m2 7 3-4m1-1 4 4-2 3-5-5m6 4v3m-3 3 3-3 3 3"/><circle cx="8" cy="12.5" r="3.3"/><circle cx="13" cy="5.5" r="3"/>',
  policy: '<path d="m6 11 4-5m4 0 4 5m0 3-4 4m-4 0-4-4"/><circle cx="4.5" cy="12.5" r="2.5"/><circle cx="12" cy="4.5" r="2.5"/><circle cx="19.5" cy="12.5" r="2.5"/><circle cx="12" cy="19.5" r="2.5"/>',
  focus: '<path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4"/><path d="M4 12q8-10 16 0-8 10-16 0Z"/><circle cx="12" cy="12" r="2"/>',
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
  compass:
    '<path fill="#3696c3" d="M6 1h8v1h2v2h2v2h1v9h-1v2h-2v1h-2v2H6v-2H4v-1H2v-2H1V6h1V4h2V2h2z"/><path fill="#66efda" d="M6 0h8v1h2v2h2v2h1v8h-1v2h-2v2h-2v1H6v-1H4v-2H2v-2H1V5h1V3h2V1h2z"/><path fill="#143454" d="M6 2h8v2h2v2h1v6h-1v2h-2v2H6v-2H4v-2H3V6h1V4h2z"/><path fill="#dbfffb" d="M4 14v-2h1v-2h2V8h2V7h3v3h-1v2H9v1H7v1zM6 1h6v1H6z"/><path fill="#ff775b" d="M8 7h2V6h2V5h2V4h2v2h-1v2h-1v2h-2v1h-1z"/>',
  bulb:
    '<path fill="#ed853d" d="M6 3h8v2h2v6h-2v2h-2v4H8v-4H6v-2H4V5h2z"/><path fill="#ffce52" d="M8 1h4v1h2v2h1v6h-2v2h-1v2H8v-2H7v-2H5V4h1V2h2zM1 1h2v2H1zM0 7h3v1H0zm1 6h2v2H1zM17 1h2v2h-2zm0 6h3v1h-3zm0 6h2v2h-2z"/><path fill="#fff7b2" d="M7 4h2V3h2v2H9v3H7zm2 5h2v5H9z"/><path fill="#b9dafa" d="M7 15h6v2H7zm1 3h4v2H8z"/>',
  gift: '<path fill="#ff4757" d="M1 6h18v5H1zM2 11h16v8H2zM4 1h4v2H5v2h4V3h2v2h4V3h-3V1h4v1h1v4H3V2h1Z"/><path fill="#b42a47" d="M2 10h16v2H2zM16 12h2v7h-2z"/><path fill="#ffca4d" d="M8 6h4v13H8z"/><path fill="#fff498" d="M9 6h2v4H9z"/><path fill="#ff9b8a" d="M2 7h5v1H2z"/>',
  tree: '<path fill="#bb7240" d="M8 15h4v5H8z"/><path fill="#1b9472" d="M8 4h4v2h2v2h2v2h-2v1h2v1h1v2h-2v1h2v1h2v2H1v-2h2v-1h2v-1H3v-2h1v-1h2v-1H4V8h2V6h2z"/><path fill="#78e8a1" d="M8 5h3v1H9v2H7v2H4V8h2V6h2zM6 11h3v1H7v2H3v-2h3zm-1 4h2v1H4v2H1v-2h4z"/><path fill="#ffd560" d="M9 0h2v2h2v1h-2v2H9V3H7V2h2zm1 12h2v2h-2zM6 15h2v2H6z"/><path fill="#ff5863" d="M12 8h2v2h-2zM6 11h2v2H6zm7 4h2v2h-2z"/>',
  snow: '<path fill="#e3f8ff" d="M9 0h2v2h2v2h-2v4h2V6h2V3h2v2h2v2h-3v2h-3v2h3v2h3v2h-2v2h-2v-3h-2v-2h-2v4h2v2h-2v2H9v-2H7v-2h2v-4H7v2H5v3H3v-2H1v-2h3v-2h3V9H4V7H1V5h2V3h2v3h2v2h2V4H7V2h2z"/><path fill="#7acaff" d="M9 8h2v4H9z"/>',
  star: '<path fill="#ffb749" d="M9 0h2v4h2v2h3v2h4v2h-4v2h-3v2h-2v5H9v-5H7v-2H4v-2H0V8h4V6h3V4h2Z"/><path fill="#fff4aa" d="M9 4h2v3h2v1h3v2h-4v1h-1v3H9v-3H8v-1H4V8h3V7h2z"/>',
  lamp: '<path fill="#ffcf67" d="M9 0h2v3h3v2H6V3h3zM6 14h8v2h-3v3H9v-3H6z"/><path fill="#fa4541" d="M5 4h10v2h2v2h1v4h-2v2H4v-2H2V8h1V6h2z"/><path fill="#ff873e" d="M8 5h4v1h2v7H6V6h2z"/><path fill="#ffdf80" d="M9 6h2v7H9z"/>',
  chart: '<path fill="#49dfcc" d="M1 11h5v7H1zm13-9h5v16h-5z"/><path fill="#ac9bff" d="M7 7h5v11H7z"/><path fill="#aefff2" d="M1 11h5v2H1zm13-9h5v2h-5z"/><path fill="#e6dfff" d="M7 7h5v2H7z"/>',
  box: '<path d="M1 4h8v2h10v11H1z" fill="#247eae"/><path d="M1 2h7v2h10v3H2v6H1z" fill="#8feaff"/><path d="M3 7h17v4h-1v4h-1v2H1v-3h1v-4h1Z" fill="currentColor"/><path d="M3 7h17v2H3z" fill="#afffed"/>',
  pad: '<path d="M3 4h14v2h2v4h1v7h-4v-2h-2v-2H6v2H4v2H0v-7h1V6h2Z" fill="#a9a6ff"/><path d="M4 4h12v2H4z" fill="#e7d6ff"/><path fill="#241951" d="M5 6h2v2h2v2H7v2H5v-2H3V8h2zM13 9h2v2h-2zm3-2h2v2h-2z"/>',
  bot: '<path fill="#76eee2" d="M9 0h2v4H9zM0 8h2v5H0zm18 0h2v5h-2z"/><path d="M4 4h12v2h2v9h-2v2H4v-2H2V6h2Z" fill="#7cc1ff"/><path fill="#15274c" d="M4 7h12v7H4z"/><path fill="#81feff" d="M6 9h2v3H6zm6 0h2v3h-2z"/>',
  heart:
    '<path fill="#ff9498" d="M3 3h5v2h4V3h5v2h2v7h-2v2h-3v2h-2v2H8v-2H6v-2H3v-2H1V5h2z"/><path fill="#ffe5db" d="M4 5h3v2H4z"/>',
  news:
    '<path fill="#55e5cf" d="M2 3h13v14H2z"/><path fill="#101b30" d="M4 5h9v4H4z"/><path fill="#ac9fff" d="M15 6h3v11h-3z"/><path fill="#b6fff3" d="M5 6h7v2H5z"/><path fill="#101b30" d="M4 11h9v1H4zm0 3h6v1H4z"/>',
};
function pixel(id) {
  return `<svg aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges">${pixels[id]}</svg>`;
}
