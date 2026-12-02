import { CASE, LEADING_SPACES_PATTERN, SPACE, TRAILING_SPACES_PATTERN, WHITESPACE_PATTERN } from './constants.js';

const toSpan = item => (typeof item === 'string' ? { text: item } : item);

export function normalizeSpans(input, cfg) {
	const list = (Array.isArray(input) ? input : [input])
		.filter(item => item != null)
		.map(toSpan);

	const upper = cfg.CASE === CASE.UPPER;
	let spans = list
		.map(span => {
			const text = String(span.text ?? '').replace(WHITESPACE_PATTERN, SPACE);
			return {
				text: upper ? text.toUpperCase() : text,
				color: span.color ?? null,
				font: span.font ?? null,
			};
		})
		.filter(span => span.text.length > 0);

	if (!spans.length) return [];

	spans[0] = { ...spans[0], text: spans[0].text.replace(LEADING_SPACES_PATTERN, '') };
	const last = spans.length - 1;
	spans[last] = { ...spans[last], text: spans[last].text.replace(TRAILING_SPACES_PATTERN, '') };

	if (cfg.MAX_CHARS) {
		let left = cfg.MAX_CHARS;
		spans = spans.map(span => {
			const text = span.text.slice(0, left);
			left -= text.length;
			return { ...span, text };
		});
	}

	return spans.filter(span => span.text.length > 0);
}
