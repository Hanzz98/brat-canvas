import { EMOJI_SOURCE } from './constants.js';

const EMOJI_AT = new RegExp(EMOJI_SOURCE, 'uy');
const COMMA_PATTERN = /[,，]/g;
const WHITESPACE_PATTERN = /\s+/g;
const SPACE = ' ';

const matchEmojiAt = (str, pos) => {
	EMOJI_AT.lastIndex = pos;
	const match = EMOJI_AT.exec(str);
	return match ? match[0] : null;
};

export function tokenize(text) {
	if (text == null) return [];
	const raw = String(text).replace(COMMA_PATTERN, SPACE).replace(WHITESPACE_PATTERN, SPACE).trim();
	const tokens = [];
	let i = 0;

	while (i < raw.length) {
		if (raw[i] === SPACE) {
			i++;
			continue;
		}

		const emoji = matchEmojiAt(raw, i);
		if (emoji) {
			tokens.push(emoji);
			i += emoji.length;
			continue;
		}

		let j = i;
		while (j < raw.length && raw[j] !== SPACE && !matchEmojiAt(raw, j)) j++;
		tokens.push(raw.slice(i, j));
		i = j;
	}

	return tokens;
}

export function tokenizeInput(input) {
	const list = input == null ? [] : Array.isArray(input) ? input : [input];
	const tokens = [];

	for (const item of list) {
		if (item == null) continue;
		const span = typeof item === 'string' ? { text: item } : item;
		for (const word of tokenize(span.text ?? '')) {
			tokens.push({ text: word, color: span.color ?? null, font: span.font ?? null });
		}
	}

	return tokens;
}
