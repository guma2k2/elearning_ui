const TILE_STEP = 48;
const TILES_PER_ROW = 8;
const FINISHED_TILES = 19;

/** One tile per lesson. The current one is as wide as two, so one place stays free. */
const TILES = Array.from({ length: 48 }, (_, index) => index).filter(
  (index) => index < FINISHED_TILES || index > FINISHED_TILES + 1
);

/** The decorative picture next to the welcome text. */
export function HomeArt() {
  return (
    <svg
      viewBox="0 0 640 432"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="block h-full w-full"
    >
      <rect width="384" height="288" className="fill-primary" />
      <rect x="384" width="256" height="144" className="fill-inverse" />
      <rect x="384" y="144" width="128" height="144" className="fill-rating" />
      <rect x="512" y="144" width="128" height="144" className="fill-accent" />
      <rect y="288" width="144" height="144" className="fill-success" />
      <rect x="144" y="288" width="240" height="144" className="fill-inverse" />
      <rect x="384" y="288" width="256" height="144" className="fill-secondary" />

      {TILES.map((index) => (
        <rect
          key={index}
          x={8 + (index % TILES_PER_ROW) * TILE_STEP}
          y={8 + Math.floor(index / TILES_PER_ROW) * TILE_STEP}
          width="32"
          height="32"
          rx="6"
          className={
            index < FINISHED_TILES ? "fill-primary-foreground" : "fill-inverse"
          }
        />
      ))}
      <rect x="152" y="152" width="80" height="32" rx="6" className="fill-rating" />

      <path d="M424 180l60 36-60 36z" className="fill-inverse" />
      <path
        d="M36 362l26 26 48-54"
        fill="none"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-white"
      />

      <rect x="176" y="322" width="120" height="14" rx="7" className="fill-inverse-foreground" />
      <rect x="176" y="352" width="176" height="14" rx="7" className="fill-inverse-muted" />
      <rect x="176" y="382" width="88" height="14" rx="7" className="fill-inverse-muted" />

      <g strokeWidth="3" className="stroke-primary">
        <circle cx="540" cy="180" r="9" fill="none" />
        <circle cx="540" cy="216" r="9" className="fill-primary" />
        <circle cx="540" cy="252" r="9" fill="none" />
      </g>
      <g className="fill-inverse">
        <rect x="562" y="174" width="54" height="12" rx="6" />
        <rect x="562" y="210" width="42" height="12" rx="6" />
        <rect x="562" y="246" width="50" height="12" rx="6" />
        <rect x="424" y="368" width="32" height="40" rx="6" />
        <rect x="472" y="344" width="32" height="64" rx="6" />
        <rect x="520" y="356" width="32" height="52" rx="6" />
        <rect x="568" y="320" width="32" height="88" rx="6" />
      </g>

      <path
        d="M430 46h164M430 72h112M430 98h140"
        strokeWidth="12"
        strokeLinecap="round"
        className="stroke-inverse-muted"
      />
    </svg>
  );
}
