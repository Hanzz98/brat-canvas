const HEX_RADIX = 16;
const CHANNEL_MAX = 255;
const CHANNEL_HEX_WIDTH = 2;
const DEFAULT_PERIOD = 1;

const toRgb = hex => {
	const n = parseInt(hex.slice(1), HEX_RADIX);
	return [(n >> 16) & CHANNEL_MAX, (n >> 8) & CHANNEL_MAX, n & CHANNEL_MAX];
};

const toHex = rgb =>
	`#${rgb.map(v => Math.round(v).toString(HEX_RADIX).padStart(CHANNEL_HEX_WIDTH, '0')).join('')}`;

export function sampleStops(stops, t, period = DEFAULT_PERIOD) {
	const p = (((t / period) % 1) + 1) % 1;

	for (let i = 1; i < stops.length; i++) {
		const [p0, c0] = stops[i - 1];
		const [p1, c1] = stops[i];
		if (p <= p1) {
			const k = p1 === p0 ? 0 : (p - p0) / (p1 - p0);
			const a = toRgb(c0);
			const b = toRgb(c1);
			return toHex(a.map((v, j) => v + (b[j] - v) * k));
		}
	}

	return stops[stops.length - 1][1];
}
