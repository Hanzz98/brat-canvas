import { join } from 'path';
import { PACKAGE_ROOT } from '../config/paths.js';

export const EMOJI_FALLBACK_BRANDS = Object.freeze([
	'apple',
	'google',
	'twitter',
	'facebook',
	'samsung',
	'microsoft',
]);

export const EMOJI_IMAGE_FILES = Object.freeze({
	apple: 'emoji-apple-image.json',
	google: 'emoji-google-image.json',
	twitter: 'emoji-twitter-image.json',
	joypixels: 'emoji-joypixels-image.json',
	blob: 'emoji-blob-image.json',
});

export const EMOJI_ASSET_DIR = join(PACKAGE_ROOT, 'assets', 'emoji');
