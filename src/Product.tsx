// Схематичные иллюстрации для распознавания типов деталей
export function Product({ id }: { id: number }) {
  const key = "pipe" + id;
  const tube = "url(#" + key + ")";
  const elbow = id === 3 || id === 4;
  const tee = id === 5 || id === 10;
  const short = id === 6 || id === 7;
  const body = (x: number, len: number, r: number) => (
    <g>
      <rect x={x} y={-r} width={len} height={r * 2} fill={tube} />
      <ellipse cx={x + len} rx={r * 0.45} ry={r} fill={tube} />
    </g>
  );
  return (
    <svg className="product" aria-hidden viewBox="0 0 64 64">
      <defs>
        <linearGradient id={key} x1="0" x2="0" y1="0" y2="1">
          {[
            "#696f73",
            "#d4d7da",
            "#91969b",
            "#51575c",
            "#34383b",
            "#64696c",
          ].map((c, i) => (
            <stop key={c} offset={i * 0.2} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="50" rx="21" ry="3" fill="#121414" opacity=".5" />
      <g
        transform={
          "translate(32 33) rotate(-30) scale(" + (id === 8 ? 1.09 : 1) + ")"
        }
      >
        {body(short ? -13 : -23, short ? 26 : elbow ? 26 : 45, short ? 14 : 10)}
        {elbow ? (
          <g transform={"rotate(" + (id === 3 ? -45 : -80) + ")"}>
            {body(-6, 24, 10)}
            {body(10, 11, 12)}
          </g>
        ) : (
          !short && body(12, 10, 11.8)
        )}
        {tee && (
          <g transform="rotate(-62)">
            {body(-2, 20, 8)}
            {body(13, 10, 10)}
          </g>
        )}
        {id === 9 && (
          <g>
            <rect x="-12" y="-16" width="25" height="29" rx="4" fill={tube} />
            <rect x="-14" y="-17" width="29" height="5" rx="2" fill="#de824e" />
          </g>
        )}
        <g transform={short ? "translate(-13) scale(1.4)" : "translate(-23)"}>
          <ellipse rx="5" ry="10" fill="#bdc1c5" />
          <ellipse rx="4" ry="8.7" fill={id === 7 ? "#777e83" : "#222628"} />
        </g>
      </g>
    </svg>
  );
}
