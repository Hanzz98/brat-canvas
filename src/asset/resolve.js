import { existsSync } from 'fs';
import { isAbsolute, join } from 'path';
import { PACKAGE_ROOT } from '../config/paths.js';

const searchRoots = () => [process.cwd(), PACKAGE_ROOT];

export function findAsset(ref) {
	if (isAbsolute(ref)) return existsSync(ref) ? ref : null;
	for (const root of searchRoots()) {
		const path = join(root, ref);
		if (existsSync(path)) return path;
	}
	return null;
}
