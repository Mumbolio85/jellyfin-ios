/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

const PALETTE = [
	'#5B8DEF',
	'#F76707',
	'#37B24D',
	'#F03E3E',
	'#7048E8',
	'#12B886',
	'#F59F00',
	'#E64980'
];

// Same title always hashes to the same palette entry, so a tile's color stays stable across renders.
export const getTileColor = (title = ''): string => {
	let hash = 0;
	for (let i = 0; i < title.length; i++) {
		hash = (hash * 31 + title.charCodeAt(i)) | 0;
	}
	return PALETTE[Math.abs(hash) % PALETTE.length];
};

const hexToRgb = (hex: string) => ({
	r: parseInt(hex.slice(1, 3), 16),
	g: parseInt(hex.slice(3, 5), 16),
	b: parseInt(hex.slice(5, 7), 16)
});

const toHex = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');

const hexToHsv = (hex: string) => {
	const { r, g, b } = hexToRgb(hex);
	const [ rn, gn, bn ] = [ r / 255, g / 255, b / 255 ];
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const d = max - min;
	const s = max === 0 ? 0 : d / max;
	const v = max;
	if (d === 0) return { h: 0, s, v };

	let h;
	switch (max) {
		case rn:
			h = (gn - bn) / d + (gn < bn ? 6 : 0);
			break;
		case gn:
			h = (bn - rn) / d + 2;
			break;
		default:
			h = (rn - gn) / d + 4;
	}
	return { h: h / 6, s, v };
};

const hsvToHex = (h: number, s: number, v: number) => {
	const i = Math.floor(h * 6);
	const f = h * 6 - i;
	const p = v * (1 - s);
	const q = v * (1 - f * s);
	const t = v * (1 - (1 - f) * s);
	let r;
	let g;
	let b;
	switch (i % 6) {
		case 0:
			r = v;
			g = t;
			b = p;
			break;
		case 1:
			r = q;
			g = v;
			b = p;
			break;
		case 2:
			r = p;
			g = v;
			b = t;
			break;
		case 3:
			r = p;
			g = q;
			b = v;
			break;
		case 4:
			r = t;
			g = p;
			b = v;
			break;
		default:
			r = v;
			g = p;
			b = q;
	}
	return `#${toHex(r * 255)}${toHex(g * 255)}${toHex(b * 255)}`;
};

// Adjusts brightness (HSV value), not HSL lightness — lightening toward white desaturates,
// while raising value keeps the hue's full saturation all the way to its brightest point.
const shade = (hex: string, valueDelta: number, minSaturation = 0) => {
	const { h, s, v } = hexToHsv(hex);
	const newS = Math.max(s, minSaturation);
	const newV = Math.min(1, Math.max(0.04, v + valueDelta));
	return hsvToHex(h, newS, newV);
};

export const interpolateColor = (from: string, to: string, t: number): string => {
	const a = hexToRgb(from);
	const b = hexToRgb(to);
	return `#${toHex(a.r + (b.r - a.r) * t)}${toHex(a.g + (b.g - a.g) * t)}${toHex(a.b + (b.b - a.b) * t)}`;
};

// Darkened/lightened endpoints of the tile's base color, for a top-to-bottom gradient.
export const getTileGradientColors = (title = ''): [string, string] => {
	const base = getTileColor(title);
	return [ shade(base, -0.5, 0.75), shade(base, 0.1, 0.75) ];
};
