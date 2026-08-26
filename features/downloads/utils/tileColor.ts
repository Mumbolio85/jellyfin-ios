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
