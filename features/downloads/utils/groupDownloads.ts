/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import type DownloadModel from '../../../models/DownloadModel';
import { DownloadStatus } from '../constants/DownloadStatus';

export interface DownloadTileGroup {
	/** A single download's key, or a series/album group key. */
	key: string;
	title?: string;
	items: DownloadModel[];
	isFolder: boolean;
}

export interface GroupedDownloads {
	movies: DownloadTileGroup[];
	shows: DownloadTileGroup[];
	music: DownloadTileGroup[];
}

interface RawGroup {
	title?: string;
	items: DownloadModel[];
}

export const getSeriesGroupKey = (download: DownloadModel) => (
	`${download.item.ServerId}_${download.item.SeriesId ?? download.item.SeriesName}`
);

export const getAlbumGroupKey = (download: DownloadModel) => (
	`${download.item.ServerId}_${download.item.AlbumId ?? download.item.Album}`
);

// Incomplete items stay as their own tiles instead of hiding inside the folder until they finish.
const foldGroup = (key: string, group: RawGroup): DownloadTileGroup[] => {
	const complete = group.items.filter(d => d.status === DownloadStatus.Complete);
	const incomplete = group.items.filter(d => d.status !== DownloadStatus.Complete);

	const tiles: DownloadTileGroup[] = [];
	if (complete.length > 0) {
		tiles.push({ key, title: group.title, items: complete, isFolder: true });
	}
	tiles.push(...incomplete.map(d => ({ key: d.key, title: d.title, items: [ d ], isFolder: false })));

	return tiles;
};

export const groupDownloads = (downloads: DownloadModel[]): GroupedDownloads => {
	const movies: DownloadTileGroup[] = [];
	const seriesGroups = new Map<string, RawGroup>();
	const albumGroups = new Map<string, RawGroup>();

	downloads.forEach(download => {
		if (download.item.SeriesName) {
			const key = getSeriesGroupKey(download);
			const group = seriesGroups.get(key);
			if (group) group.items.push(download);
			else seriesGroups.set(key, { title: download.item.SeriesName, items: [ download ] });
		} else if (download.item.Album) {
			const key = getAlbumGroupKey(download);
			const group = albumGroups.get(key);
			if (group) group.items.push(download);
			else albumGroups.set(key, { title: download.item.Album, items: [ download ] });
		} else {
			movies.push({ key: download.key, title: download.title, items: [ download ], isFolder: false });
		}
	});

	const shows = Array.from(seriesGroups.entries())
		.flatMap(([ key, group ]) => foldGroup(key, group));

	const music = Array.from(albumGroups.entries())
		.flatMap(([ key, group ]) => foldGroup(key, group));

	return { movies, shows, music };
};
