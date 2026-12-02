import { DEFAULT_THEME, DEFAULT_VIEWPORT, PREFIX, VIEWPORT } from '../config/constants.js';
import { ALIASES, BASE } from '../theme/base.js';
import { resolveTheme } from '../theme/registry.js';
import { prefixedError } from '../utils/error.js';

const VIEWPORT_VALUES = Object.values(VIEWPORT);

export function buildConfig(options) {
	const { theme = DEFAULT_THEME, viewport = DEFAULT_VIEWPORT, ...rest } = options;
	if (!VIEWPORT_VALUES.includes(viewport)) {
		throw prefixedError(PREFIX.BRAT, `unknown viewport "${viewport}". Available: ${VIEWPORT_VALUES.join(', ')}`);
	}

	const { mobile = {}, ...themeCfg } = resolveTheme(theme);
	const viewportCfg = viewport === VIEWPORT.MOBILE ? mobile : {};

	const aliased = {};
	const internal = {};
	for (const [key, value] of Object.entries(rest)) {
		if (value === undefined) continue;
		if (Object.hasOwn(ALIASES, key)) aliased[ALIASES[key]] = value;
		else if (Object.hasOwn(BASE, key)) internal[key] = value;
	}

	const cfg = { ...BASE, ...themeCfg, ...viewportCfg, ...aliased, ...internal };
	cfg.W = Math.max(cfg.W, cfg.BOX_W);
	cfg.H = Math.max(cfg.H, cfg.BOX_H);
	return cfg;
}
