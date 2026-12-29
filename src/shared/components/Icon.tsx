const paths = {
  people: "M2 21v-2a6 6 0 0112 0v2 M8 3a4 4 0 100 8 4 4 0 000-8 M16 4a3 3 0 010 6 M16 14q6 0 6 7",
  gate: "M3 21V4h18v17M8 21V9h8v12M1 21h22",
  network: "M9 3h6v5H9z M12 8v4M5 16v-4h14v4 M2 16h6v5H2z M16 16h6v5h-6z",
  badge: "M4 5h16v16H4z M9 3h6v4H9z M8 12h8M8 16h5",
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  building: 'M3 21h18M5 21V4l10-2v19M15 9h5v12M8 7h3M8 11h3M8 15h3',
  card: 'M2 5h20v14H2zM2 10h20M6 15h4',
  exit: 'M10 3H4v18h6M10 12h12m-5-5 5 5-5 5',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  active: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6',
  pause: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 9v6m4-6v6',
  archive: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  plus: 'M12 4v16M4 12h16',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  close: 'M6 6l12 12M6 18 18 6',
  email: 'M3 5h18v14H3z M3 6l9 7 9-7',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  eye: 'M2 12Q12-3 22 12Q12 27 2 12Z M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  hidden: 'M3 3l18 18 M5 8l-3 4q7 10 15 5 M9 6q7-3 13 6l-3 4 M10 10a3 3 0 0 0 4 4',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  check: 'M4 12l5 5L20 6',
  refresh: 'M20 11a8 8 0 1 0-1 5 M20 4v7h-7',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>
}
