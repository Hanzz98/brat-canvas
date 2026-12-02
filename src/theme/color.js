import { solid } from './base.js';

const COLOR_NAMES = {
	charcoal: ['#36454f', '#ffffff'],
	slate: ['#708090', '#ffffff'],
	ice: ['#d6eaf8', '#000000'],
	brat: ['#8ace00', '#000000'],
	neon: ['#39ff14', '#000000'],
	lime: ['#00ff00', '#000000'],
	mint: ['#98ff98', '#000000'],
	crimson: ['#dc143c', '#ffffff'],
	coral: ['#ff6b6b', '#ffffff'],
	ruby: ['#9b111e', '#ffffff'],
	maroon: ['#800000', '#ffffff'],
	rose: ['#ff007f', '#ffffff'],
	pink: ['#ff69b4', '#ffffff'],
	bubblegum: ['#fe5bac', '#ffffff'],
	peach: ['#ffcba4', '#000000'],
	lavender: ['#e6e6fa', '#000000'],
	purple: ['#6a0dad', '#ffffff'],
	grape: ['#6f2da8', '#ffffff'],
	indigo: ['#4b0082', '#ffffff'],
	midnight: ['#191970', '#ffffff'],
	navy: ['#001f3f', '#ffffff'],
	sky: ['#87ceeb', '#000000'],
	cyan: ['#00ffff', '#000000'],
	teal: ['#008080', '#ffffff'],
	forest: ['#228b22', '#ffffff'],
	emerald: ['#009b77', '#ffffff'],
	olive: ['#808000', '#ffffff'],
	orange: ['#ff6600', '#ffffff'],
	amber: ['#ffbf00', '#000000'],
	gold: ['#ffd700', '#000000'],
	chocolate: ['#7b3f00', '#ffffff'],
	coffee: ['#6f4e37', '#ffffff'],
	sand: ['#c2b280', '#000000'],
};

export const COLOR_THEMES = Object.fromEntries(
	Object.entries(COLOR_NAMES).map(([name, [bg, text]]) => [name, solid(bg, text)])
);
