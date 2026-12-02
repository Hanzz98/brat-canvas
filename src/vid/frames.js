const SPACE = ' ';

export function splitIntoLayers(tokens, maxWordPerLayer) {
	if (!maxWordPerLayer || maxWordPerLayer === Infinity) return [tokens];
	const layers = [];
	for (let i = 0; i < tokens.length; i += maxWordPerLayer) {
		layers.push(tokens.slice(i, i + maxWordPerLayer));
	}
	return layers;
}

export function buildFrames(layers) {
	const frames = [];
	const lastInLayerIdx = new Set();

	for (const layer of layers) {
		const spans = [];
		layer.forEach((token, ti) => {
			spans.push({ text: (ti > 0 ? SPACE : '') + token.text, color: token.color, font: token.font });
			frames.push({ spans: [...spans] });
			if (ti === layer.length - 1) lastInLayerIdx.add(frames.length - 1);
		});
	}

	return { frames, lastInLayerIdx };
}

export const textLength = spans => spans.reduce((n, span) => n + span.text.length, 0);

export const frameText = spans => spans.map(span => span.text).join('');
