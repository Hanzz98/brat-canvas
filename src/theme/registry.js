import { PREFIX } from '../config/constants.js';
import { prefixedError } from '../utils/error.js';
import { COLOR_THEMES } from './color.js';
import { WEB_THEMES } from './web.js';

const custom = {};

const tables = () => [custom, WEB_THEMES, COLOR_THEMES];

const findTheme = name => tables().find(table => Object.hasOwn(table, name))?.[name];

export function registerTheme(name, config = {}) {
	const { extends: parent, ...rest } = config;
	const base = parent ? resolveTheme(parent) : {};
	custom[name] = { ...base, ...rest };
	return custom[name];
}

export function listThemes() {
	return [...new Set(tables().flatMap(table => Object.keys(table)))];
}

export function resolveTheme(name) {
	const theme = findTheme(name);
	if (!theme) {
		throw prefixedError(PREFIX.BRAT, `unknown theme "${name}". Available: ${listThemes().join(', ')}`);
	}
	return theme;
}
