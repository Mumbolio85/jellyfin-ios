/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React, { useMemo, type FC } from 'react';
import { useTranslation } from 'react-i18next';

import type DownloadModel from '../../../models/DownloadModel';
import { DownloadAction } from '../constants/DownloadAction';
import { groupDownloads, type DownloadTileGroup } from '../utils/groupDownloads';

import DownloadSection from './DownloadSection';

export type DownloadSortMode = 'name' | 'date';

interface DownloadGridProps {
	downloads: DownloadModel[];
	sortMode: DownloadSortMode;
	onAction: (item: DownloadModel, action: DownloadAction) => void;
	onOpenGroup: (group: DownloadTileGroup) => void;
	onDeleteGroup: (group: DownloadTileGroup) => void;
}

const sortGroups = (groups: DownloadTileGroup[], sortMode: DownloadSortMode, dateIndex: Map<string, number>) => {
	const sorted = [ ...groups ];
	if (sortMode === 'name') {
		sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
	} else {
		// A folder's position uses its most-recently-added item, so a show bumps up when a new episode is added.
		sorted.sort((a, b) => {
			const aIndex = Math.max(...a.items.map(i => dateIndex.get(i.key) ?? 0));
			const bIndex = Math.max(...b.items.map(i => dateIndex.get(i.key) ?? 0));
			return bIndex - aIndex;
		});
	}
	return sorted;
};

const DownloadGrid: FC<DownloadGridProps> = ({ downloads, sortMode, onAction, onOpenGroup, onDeleteGroup }) => {
	const { t } = useTranslation();

	const { movies, shows, music } = useMemo(() => groupDownloads(downloads), [ downloads ]);

	// Downloads are stored in add-order, so the array index doubles as a "date added" rank.
	const dateIndex = useMemo(() => new Map(downloads.map((d, index) => [ d.key, index ])), [ downloads ]);

	const sortedMovies = useMemo(() => sortGroups(movies, sortMode, dateIndex), [ movies, sortMode, dateIndex ]);
	const sortedShows = useMemo(() => sortGroups(shows, sortMode, dateIndex), [ shows, sortMode, dateIndex ]);
	const sortedMusic = useMemo(() => sortGroups(music, sortMode, dateIndex), [ music, sortMode, dateIndex ]);

	return (
		<>
			<DownloadSection
				title={t('downloads.sections.movies')}
				category='movie'
				groups={sortedMovies}
				onAction={onAction}
				onOpenGroup={onOpenGroup}
				onDeleteGroup={onDeleteGroup}
			/>
			<DownloadSection
				title={t('downloads.sections.shows')}
				category='show'
				groups={sortedShows}
				onAction={onAction}
				onOpenGroup={onOpenGroup}
				onDeleteGroup={onDeleteGroup}
			/>
			<DownloadSection
				title={t('downloads.sections.music')}
				category='music'
				groups={sortedMusic}
				onAction={onAction}
				onOpenGroup={onOpenGroup}
				onDeleteGroup={onDeleteGroup}
			/>
		</>
	);
};

DownloadGrid.displayName = 'DownloadGrid';
export default DownloadGrid;
