const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s))
const paths = {
  book: '<path d="M12 6C9 3 5 3.6 2 4.4v15c4-1 7-1 10 1 3-2 6-2 10-1v-15C19 3.6 15 3 12 6Zm0 0v14"/>',
  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9 9a3 3 0 1 1 5 2.25c-1.2 1-2 1.1-2 2.55M12 16.9v.1"/>',
  settings:
    '<path d="m9.8 3 .6-1h3.2l.8 2.2 2.2.95 2.2-.85 2.1 2.3-.9 2.2.9 2 2 1v2.8l-2.2.9-.9 2 .7 2-2.3 2.1-2.1-.9-2 .8-.9 2.1h-3.1l-.9-2.1-2-.9-2.1.9L3 19.2l.9-2.3-.9-2-2-.9v-3l2.2-.9.9-2.1-.8-2.1 2.2-2.1 2.1 1 2-.8z" transform="translate(1.25 .6) scale(.9)"/><circle cx="12" cy="12" r="3.55"/>',
  volume: '<path d="M11 4 6 8H3v8h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 4 6 8H3v8h3l5 4zM16 9l6 6m0-6-6 6"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9.25"/><path d="M12 6.6V12l3.6 2"/>',
  zoom: '<circle cx="10.25" cy="10.25" r="7.4"/><path d="m16 16 5 5M7 10.25h6.5m-3.25-3.3v6.6"/>',
  small: '<circle cx="10.25" cy="10.25" r="7.4"/><path d="m16 16 5 5M7 10.25h6.5"/>',
  pause: '<path stroke-width="3.9" d="M8 5.5v13M16 5.5v13"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 4.8c0-2 1.3-2.6 3-1.6l12 7.2q2.4 1.6 0 3.2L9 20.8c-1.7 1-3 .4-3-1.6z"/>',
  undo: '<path d="M9 4 3 10l6 6M4 10h10a7 7 0 0 1 7 7v2"/>',
  eraser:
    '<path d="M4 17.8q-2.6-2.4-.3-4.7l9.4-9.4q1.8-1.8 3.6 0l4 4q2 2 .1 4L12 21H7ZM8.2 8.7l8 8M11 21h10"/>',
  pencil:
    '<path d="M4.1 15.1 16.5 2.7q1-1 2.2 0l2.6 2.6q1 1 0 2.2L8.9 19.9 3 21ZM14 5.4l4.6 4.6M4.5 15l4.6 4.6"/>',
  bulb: '<path d="M9 16c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8zM9 19h6M11 22h2M12 16v-5l-2-2m2 2 2-2"/>',
  shuffle:
    '<path d="M3 6h3C11 6 13 18 18 18h3m-3-3 3 3-3 3M3 18h3c1.5 0 2.8-1.3 4-3M14 9c1.5-2.1 2.4-3 4-3h3m-3-3 3 3-3 3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L20 5"/>',
  spark:
    '<path fill="currentColor" stroke="none" d="M11 1C9 9 9 9 2 11c7 2 7 2 9 10 2-8 2-8 9-10-7-2-7-2-9-10ZM20 0q-.5 3-3 4 2.5.5 3 4 .5-3.5 3-4-2.5-1-3-4Z"/>',
  n0: '<path stroke="none" fill="currentColor" d="M14 2.5Q15 8 20 9.5l-1 3c-2-.2-4-1.3-5.3-2.5v7c0 6.3-11.3 7.6-11.3 1.8 0-3.4 4.4-6 8.1-4.9V3.4Q10.5 2 12 2z"/>',
  n1: '<path stroke="none" fill="currentColor" d="m6 6 15-4v14a4 4 0 1 1-2.7-3.8V8L8.8 10.5v7.6a4 4 0 1 1-2.8-3.8Z"/>',
  n2: '<path stroke="none" fill="currentColor" d="M15 1h-3v12.3C7.4 12 3 14.7 3 18.1c0 5.6 12 5.4 12-1V11l5.3 3 1.1-3.1L15 7.5V5.9L20.3 9l1.1-3.1z"/>',
}
function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">' +
    paths[id] +
    '</svg>'
  )
}
$$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
