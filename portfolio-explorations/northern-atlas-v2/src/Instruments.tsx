export function Compass() {
  return (
    <svg
      viewBox="-160 -160 320 320"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle r="135" strokeWidth=".7" />
      <circle r="130" strokeWidth="1.25" />
      <circle r="114" strokeWidth=".8" />
      <circle r="106" strokeWidth=".45" />
      {Array.from({ length: 120 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 3})`}
          d={i % 5 ? "M0-130v4" : "M0-130v10"}
          strokeWidth={i % 5 ? 0.6 : 1.2}
        />
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const len = i % 2 ? 54 : i % 4 ? 81 : 111;
        const wing = i % 2 ? 5 : 10;
        return (
          <g key={i} transform={`rotate(${i * 22.5})`} strokeWidth=".85">
            <path
              d={`M0 ${-len} L${wing} -11 0 0 Z`}
              fill="currentColor"
              fillOpacity=".76"
            />
            <path
              d={`M0 ${-len} L-${wing} -11 0 0 Z`}
              fill="#ebe7d6"
              fillOpacity=".6"
            />
          </g>
        );
      })}
      <circle r="13" fill="#e8e4d3" />
      <circle r="8" />
      <circle r="2" fill="currentColor" />
      {["N", "E", "S", "W"].map((l, i) => (
        <text
          key={l}
          transform={`rotate(${i * 90})`}
          y="-140"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontFamily="Georgia,serif"
          fontSize="12"
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

export function Registration() {
  return (
    <svg viewBox="0 0 30 30" className="registration" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <circle cx="15" cy="15" r="7" />
        <path d="M0 15h30M15 0v30" />
      </g>
    </svg>
  );
}
