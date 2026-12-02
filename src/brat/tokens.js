import { splitEmojiParts } from '../emoji/index.js';
import { BREAK_AFTER, LAYOUT, SPACE } from './constants.js';

const isSpacePart = part => part.type === 'text' && part.value === SPACE;

export function buildTokens(spans, cfg) {
	const tokens = [];
	let segs = [];
	const breakHyphen = cfg.LAYOUT !== LAYOUT.DIAMOND;

	const endToken = (space, brk) => {
		if (segs.length) {
			tokens.push({ segs, space, brk, index: -1 });
			segs = [];
		} else if (tokens.length) {
			const last = tokens[tokens.length - 1];
			last.space = last.space || space;
			last.brk = last.brk || brk;
		}
	};

	for (const span of spans) {
		const family = span.font ?? cfg.FONT;
		const color = span.color ?? cfg.C_TEXT;
		const parts = splitEmojiParts(span.text);

		parts.forEach((part, i) => {
			if (isSpacePart(part)) {
				endToken(true, true);
				return;
			}
			if (part.type === 'emoji') {
				segs.push({ type: 'emoji', value: part.value, family, color });
				return;
			}

			segs.push({ type: 'text', value: part.value, family, color });

			const next = parts[i + 1];
			if (breakHyphen && BREAK_AFTER.has(part.value) && segs.length > 1 && next && !isSpacePart(next)) {
				endToken(false, true);
			}
		});
	}

	endToken(false, false);
	tokens.forEach((token, i) => {
		token.index = i;
	});
	return tokens;
}
