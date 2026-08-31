/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

export type DownloadTileCategory = 'movie' | 'show' | 'music';

const ICONS: Record<DownloadTileCategory, string> = {
	movie: 'film-outline',
	show: 'tv-outline',
	music: 'musical-notes-outline'
};

export const getTileIcon = (category: DownloadTileCategory): string => ICONS[category];
