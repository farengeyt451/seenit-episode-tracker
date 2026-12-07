import { clsx } from 'clsx';
import { CSSProperties, JSX, memo } from 'react';

enum SnowZone {
  Back = 'back',
  Front = 'front',
  Side = 'side',
}

interface SnowLayerConfig {
  id: string;
  zone: SnowZone;
  count: number;
  seed: number;
  fallDurationS: number;
  swayDurationS: number;
}

interface SnowLayer {
  id: string;
  zone: SnowZone;
  style: CSSProperties;
}

interface GarlandBulb {
  x: number;
  y: number;
  color: string;
}

const GARLAND_BULBS: GarlandBulb[] = [
  { x: 18, y: 10, color: '#ffb547' },
  { x: 50, y: 14, color: '#ff7a59' },
  { x: 82, y: 16, color: '#ffe7a3' },
  { x: 114, y: 17, color: '#e8c77a' },
  { x: 146, y: 16, color: '#f87171' },
  { x: 178, y: 14, color: '#ffb547' },
  { x: 210, y: 10, color: '#ff7a59' },
  { x: 263, y: 10, color: '#ffe7a3' },
  { x: 295, y: 14, color: '#e8c77a' },
  { x: 327, y: 16, color: '#f87171' },
  { x: 359, y: 17, color: '#ffb547' },
  { x: 391, y: 16, color: '#ff7a59' },
  { x: 423, y: 14, color: '#ffe7a3' },
  { x: 455, y: 10, color: '#e8c77a' },
];

const GARLAND_GLOW_SIZE_PX = 22;

const SNOW_TILE_WIDTH_PX = 480;
const SNOW_COLOR_DARK = '#ffffff';
const SNOW_COLOR_LIGHT = '#94a3b8';

const SNOW_ZONE_CLASS: Record<SnowZone, string> = {
  [SnowZone.Back]: 'seenit-snow-zone-back z-0',
  [SnowZone.Front]: 'seenit-snow-zone-front z-20',
  [SnowZone.Side]: 'seenit-snow-zone-side z-20',
};

/** Must match the zone heights in tailwind.css, the tile height is one full fall */
const SNOW_ZONE_HEIGHT_PX: Record<SnowZone, number> = {
  [SnowZone.Back]: 150,
  [SnowZone.Front]: 125,
  [SnowZone.Side]: 130,
};

/**
 * Horizontal lanes in % of the popup width. Front flakes in the center lane fall through the header;
 * side lanes sit under the menu button and the right icon group, so their zone is masked until
 * below the icon row and flakes there never overlap the icons
 */
const SNOW_LANES: Record<SnowZone, [start: number, width: number][]> = {
  [SnowZone.Back]: [[0, 100]],
  [SnowZone.Front]: [[30, 46]],
  [SnowZone.Side]: [
    [1, 26],
    [77, 22],
  ],
};

/**
 * Flakes are baked into a repeating SVG tile per layer and only the layers are animated:
 * per-flake animations are sampled on the main thread every frame and cost far more
 */
const SNOW_LAYER_CONFIGS: SnowLayerConfig[] = [
  { id: 'back-slow', zone: SnowZone.Back, count: 11, seed: 7, fallDurationS: 18, swayDurationS: 4.6 },
  { id: 'back-fast', zone: SnowZone.Back, count: 11, seed: 19, fallDurationS: 14, swayDurationS: 3.8 },
  { id: 'front-slow', zone: SnowZone.Front, count: 7, seed: 31, fallDurationS: 11, swayDurationS: 3.2 },
  { id: 'front-fast', zone: SnowZone.Front, count: 7, seed: 43, fallDurationS: 8, swayDurationS: 2.6 },
  { id: 'side', zone: SnowZone.Side, count: 10, seed: 53, fallDurationS: 9.5, swayDurationS: 3 },
];

const createRandom = (seed: number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

const round = (value: number): number => Math.round(value * 100) / 100;

const createSnowTile = ({ zone, count, seed }: SnowLayerConfig, color: string): string => {
  const random = createRandom(seed);
  const isBack = zone === SnowZone.Back;
  const height = SNOW_ZONE_HEIGHT_PX[zone];
  const lanes = SNOW_LANES[zone];
  const totalWidth = lanes.reduce((sum, [, width]) => sum + width, 0);

  const getX = (index: number): number => {
    let offset = ((index + random()) / count) * totalWidth;
    for (const [start, width] of lanes) {
      if (offset <= width) return ((start + offset) / 100) * SNOW_TILE_WIDTH_PX;
      offset -= width;
    }
    return (lanes[0][0] / 100) * SNOW_TILE_WIDTH_PX;
  };

  const flakes = Array.from({ length: count }, (_, index) => {
    const size = isBack ? 4 + random() * 3 : 2.4 + random() * 1.6;
    const rx = size / 2;
    const ry = random() < 0.5 ? rx * 0.76 : rx;
    const cx = round(getX(index));
    const cy = round(rx + 4 + random() * (height - size - 8));
    const opacity = round(isBack ? 0.32 + random() * 0.2 : 0.75 + random() * 0.25);
    const tilt = Math.round(random() * 160 - 80);

    return `<ellipse cx="${cx}" cy="${cy}" rx="${round(rx)}" ry="${round(ry)}" fill-opacity="${opacity}" transform="rotate(${tilt} ${cx} ${cy})"/>`;
  });

  const blur = isBack ? '<filter id="b"><feGaussianBlur stdDeviation="1.8"/></filter>' : '';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SNOW_TILE_WIDTH_PX}" height="${height}">${blur}` +
    `<g fill="${color}"${isBack ? ' filter="url(#b)"' : ''}>${flakes.join('')}</g></svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const SNOW_LAYERS: SnowLayer[] = SNOW_LAYER_CONFIGS.map(config => ({
  id: config.id,
  zone: config.zone,
  style: {
    '--snow-tile': createSnowTile(config, SNOW_COLOR_DARK),
    '--snow-tile-light': createSnowTile(config, SNOW_COLOR_LIGHT),
    '--snow-tile-height': `${SNOW_ZONE_HEIGHT_PX[config.zone]}px`,
    '--snow-fall-duration': `${config.fallDurationS}s`,
    '--snow-sway-duration': `${config.swayDurationS}s`,
  } as CSSProperties,
}));

const SnowZoneView = ({ zone }: { zone: SnowZone }): JSX.Element => (
  <div
    data-tag={`winter-decor__snow-${zone}`}
    aria-hidden="true"
    className={clsx('pointer-events-none absolute inset-x-0 top-0 overflow-hidden', SNOW_ZONE_CLASS[zone])}
  >
    {SNOW_LAYERS.filter(layer => layer.zone === zone).map(({ id, style }) => (
      <div
        key={id}
        className="seenit-snow-sway"
        style={style}
      >
        <div className="seenit-snow-fall" />
      </div>
    ))}
  </div>
);

const Garland = (): JSX.Element => (
  <div
    data-tag="winter-decor__garland"
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-7.5"
  >
    <GarlandGlows className="opacity-30" />
    {/* The wave is one band sweeping over static glows; the inner layer counter-moves so the glows stay in place */}
    <div className="seenit-garland-sweep">
      <div className="seenit-garland-sweep-inner">
        <GarlandGlows className="opacity-90" />
      </div>
    </div>
    <GarlandWire />
  </div>
);

const GarlandGlows = ({ className }: { className: string }): JSX.Element => (
  <div className={clsx('absolute inset-y-0 left-0 w-120', className)}>
    {GARLAND_BULBS.map(({ x, y, color }) => (
      <span
        key={x}
        className="absolute rounded-full"
        style={{
          left: x + 3.5 - GARLAND_GLOW_SIZE_PX / 2,
          top: y + 5 - GARLAND_GLOW_SIZE_PX / 2,
          width: GARLAND_GLOW_SIZE_PX,
          height: GARLAND_GLOW_SIZE_PX,
          backgroundImage: `radial-gradient(closest-side, ${color}, transparent)`,
        }}
      />
    ))}
  </div>
);

const GarlandWire = (): JSX.Element => (
  <svg
    viewBox="0 0 480 30"
    className="absolute inset-0 h-full w-full overflow-visible"
  >
    <path
      d="M-10 3C75 17.67 160 17.67 245 3M235 3C320 17.67 405 17.67 490 3"
      fill="none"
      strokeWidth={1.3}
      strokeLinecap="round"
      className="light:stroke-slate-400 stroke-slate-600"
    />
    {GARLAND_BULBS.map(({ x, y, color }) => (
      <g key={x}>
        <rect
          x={x + 2}
          y={y - 2}
          width={4}
          height={3}
          rx={0.5}
          className="light:fill-slate-500 fill-slate-700"
        />
        <ellipse
          cx={x + 3.5}
          cy={y + 5}
          rx={3.5}
          ry={5}
          fill={color}
        />
        <circle
          cx={x + 3}
          cy={y + 3}
          r={1}
          fill="#ffffff"
          fillOpacity={0.7}
        />
      </g>
    ))}
  </svg>
);

/**
 * Header winter decoration: warm glow and blurred snow behind the header controls,
 * sharp snow and a fairy-light garland in front. Must be rendered inside the header strip,
 * with the header content positioned above `z-0` and below `z-20`
 */
export const WinterDecor = memo((): JSX.Element => (
  <>
    <div
      data-tag="winter-decor__glow"
      aria-hidden="true"
      className="seenit-winter-glow pointer-events-none absolute inset-x-0 -top-20 z-0 h-50"
    />
    <SnowZoneView zone={SnowZone.Back} />
    <SnowZoneView zone={SnowZone.Front} />
    <SnowZoneView zone={SnowZone.Side} />
    <Garland />
  </>
));

WinterDecor.displayName = 'WinterDecorComponent';

export const WinterSnowCap = memo((): JSX.Element => (
  <svg
    data-tag="winter-decor__snow-cap"
    aria-hidden="true"
    viewBox="-1 0 34 10"
    className="pointer-events-none absolute -top-1.25 -left-px h-2.5 w-8.5 drop-shadow-[0_1px_1px_rgba(15,23,42,0.35)]"
  >
    <path
      d="M0 9C-1 4 3 1.5 7 2.5C10 .5 15 .3 18 2C22 .8 28 1.2 30 4C33 5 33 8 32 9C31 7.5 29 7.8 28 9.5C26 8 23 8.5 22 9.6C19 8 15 8.2 13 9.6C10 8.2 6 8 5 9.6C3.5 8.3 1 8.2 0 9Z"
      fill="#f8fafc"
    />
  </svg>
));

WinterSnowCap.displayName = 'WinterSnowCapComponent';
