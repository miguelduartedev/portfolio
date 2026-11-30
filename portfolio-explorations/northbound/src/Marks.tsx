export function Arrow({
  direction = "diagonal",
  size = 16,
}: {
  direction?: "diagonal" | "down" | "up" | "right"
  size?: number
}) {
  const rotate = { diagonal: 0, down: 135, up: -45, right: 45 }[direction]
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
    >
      <g
        transform={`rotate(${rotate} 10 10)`}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      >
        <path d="M4 16 15 5M5 5h10v10" />
      </g>
    </svg>
  )
}
export function Compass() {
  return (
    <svg aria-hidden="true" className="compass" viewBox="0 0 40 40" fill="none">
      <circle
        cx="20"
        cy="20"
        r="18.1"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M20 1v4M20 35v4M1 20h4m30 0h4" stroke="currentColor" />
      <path d="m25.8 6.6-4 16-8.5 10.2 4-16Z" fill="currentColor" />
      <path d="m25.8 6.6-4 16-4.5-5.8Z" fill="#b7653e" />
    </svg>
  )
}
export function LensIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M11 0v6m0 10v6M0 11h6m10 0h6" />
      <circle cx="11" cy="11" r="1" fill="currentColor" />
    </svg>
  )
}
export function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Northbound, back to top">
      <Compass />
      <span>Northbound</span>
    </a>
  )
}
