import { coast } from "./margins.json";
// The same west-coast trace cuts the old sheet and forms the returning paper edge.
const edge = coast.map((x, i) => [x * 0.42, i / (coast.length - 1)]);
const lake =
  "M 2 -1 L 2 2 L " +
  [...edge]
    .reverse()
    .map(([x, y]) => x + " " + y)
    .join(" L ") +
  " Z";
const paper =
  "M -1 2 L 2 2 L " +
  [...edge]
    .reverse()
    .map(([x, y]) => y + " " + x * 0.72)
    .join(" L ") +
  " Z";
const horizon =
  "M 2 2 L 2 -1 L " +
  edge.map(([x, y]) => x * 0.55 - y * 0.65 + " " + y).join(" L ") +
  " Z";
export function Mattes() {
  return (
    <svg aria-hidden="true" className="definitions" width="0" height="0">
      <defs>
        {[
          [lake, "lake-cut"],
          [paper, "paper-cut"],
          [horizon, "night-cut"],
        ].map(([d, id]) => (
          <clipPath id={id} key={id} clipPathUnits="objectBoundingBox">
            <path d={d} data-matte={id} />
          </clipPath>
        ))}
      </defs>
    </svg>
  );
}
