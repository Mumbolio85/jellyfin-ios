/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { getTileColor, getTileGradientColors, interpolateColor } from '../tileColor';

describe('getTileColor', () => {
	it('returns the same color for the same title', () => {
		expect(getTileColor('Show X')).toBe(getTileColor('Show X'));
	});

	it('returns a hex color', () => {
		expect(getTileColor('Show X')).toMatch(/^#[0-9a-f]{6}$/i);
	});
});

describe('getTileGradientColors', () => {
	it('returns a lighter and a darker shade of the base color', () => {
		const base = getTileColor('Show X');
		const [ light, dark ] = getTileGradientColors('Show X');

		expect(light).not.toBe(base);
		expect(dark).not.toBe(base);
		expect(light).not.toBe(dark);
	});
});

describe('interpolateColor', () => {
	it('returns the start color at t=0 and end color at t=1', () => {
		expect(interpolateColor('#000000', '#ffffff', 0)).toBe('#000000');
		expect(interpolateColor('#000000', '#ffffff', 1)).toBe('#ffffff');
	});

	it('returns a midpoint color at t=0.5', () => {
		expect(interpolateColor('#000000', '#ffffff', 0.5)).toBe('#808080');
	});
});
