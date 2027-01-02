/** A ragged line that looks the same on the server and in the browser. */
function ragged(seed: number, base: number, rough: number) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const points: string[] = [];
  for (let x = 0; x < 1200; x += 7 + next() * 15) points.push(`${x.toFixed(1)} ${(base + (next() - 0.5) * rough + Math.sin(x / 70 + seed) * 4).toFixed(1)}`);
  return [...points, `1200 ${base}`];
}

/** The ripped paper along the top of a project while it is being uncovered. */
export default function TornEdge({ seed }: { seed: number }) {
  const top = ragged(seed * 7919, 16, 13);
  const bottom = ragged(seed * 104729, 44, 11).reverse();
  return (
    <svg className="torn" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
      <path d={`M${top.join("L")}L${bottom.join("L")}Z`} transform="translate(0 -9)" fill="#000" opacity=".35" />
      <path d={`M${top.join("L")}L${bottom.join("L")}Z`} fill="#f1eee6" />
    </svg>
  );
}
