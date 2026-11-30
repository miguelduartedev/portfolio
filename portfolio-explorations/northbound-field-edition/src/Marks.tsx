export function Mark() {
  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden="true"
      className="brand-mark"
      fill="currentColor"
    >
      <path d="M2 35 19 5l7 12-4 7-3-6L9 35z" />
      <path d="m15 35 15-26 13 26h-8l-5-12-7 12z" />
    </svg>
  )
}

type IconName =
  | 'upRight'
  | 'down'
  | 'right'
  | 'left'
  | 'up'
  | 'lens'
  | 'close'
  | 'pause'
  | 'play'
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths = {
    upRight: 'M5 15 15 5M5.5 5H15v9.5',
    down: 'M10 2.5v15m-6-6 6 6 6-6',
    right: 'M2.5 10h15m-6-6 6 6-6 6',
    left: 'M17.5 10h-15m6 6-6-6 6-6',
    up: 'M10 17.5v-15m-6 6 6-6 6 6',
    lens: 'M14 14l4 4M15.3 9a6.3 6.3 0 1 1-12.6 0 6.3 6.3 0 0 1 12.6 0ZM6 9h6m-3-3v6',
    close: 'm4 4 12 12m0-12L4 16',
    pause: 'M7 4v12m6-12v12',
    play: 'm6 3 10 7-10 7z',
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Compass() {
  return (
    <svg
      viewBox="0 0 46 46"
      width="42"
      height="42"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".8"
    >
      <circle cx="23" cy="23" r="15.5" />
      <path d="M23 1v7m0 30v7M1 23h7m30 0h7M11 11l3 3m18 18 3 3M11 35l3-3m18-18 3-3" />
      <path d="m30.7 9.7-4.2 17-11.2 9.6 4.1-17z" />
      <path
        fill="currentColor"
        d="m30.7 9.7-7.7 13.2-3.6-3.6zM15.3 36.3 23 23l3.5 3.7z"
      />
    </svg>
  )
}
