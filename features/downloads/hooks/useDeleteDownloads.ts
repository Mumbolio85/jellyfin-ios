/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import * as FileSystem from 'expo-file-system';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { useStores } from '../../../hooks/useStores';
import type DownloadModel from '../../../models/DownloadModel';

/** Shared by the top-level grid and series/album screens so edit-mode selection survives navigating between them. */
export const useDeleteDownloads = () => {
	const { downloadStore, downloadsSelectionStore } = useStores();
	const { t } = useTranslation();

	const deleteItem = useCallback(async (download: DownloadModel) => {
		// TODO: Add user messaging on errors
		try {
			// Delete the download file
			await FileSystem.deleteAsync(download.uri, { idempotent: true });

			// Get the path for each subdirectory the item exists in descending order
			// i.e. [ 'Downloads/Series Name/Season 1/', 'Downloads/Series Name/', 'Downloads/' ]
			const pathParts = download.relativePath.split('/').filter(p => p);
			const checkPaths: string[] = [];
			for (let i = pathParts.length; i > 0; i--) {
				checkPaths.push(pathParts.slice(0, i).join('/') + '/');
			}
			// Iterate over each subdirectory
			for (const p of checkPaths) {
				const uri = encodeURI(`${FileSystem.documentDirectory}${p}`);
				const info = await FileSystem.getInfoAsync(uri);
				// Verify the subdirectory exists and is a directory
				if (info.exists && info.isDirectory) {
					// Delete the subdirectory if it is empty
					const contents = await FileSystem.readDirectoryAsync(uri);
					if (!contents.length) {
						console.debug('Deleting empty subdirectory', p);
						await FileSystem.deleteAsync(uri, { idempotent: true });
					} else {
						// If a subdirectory has content do not continue checking parents
						console.debug('Skipping subdirectory with content', p, contents);
						break;
					}
				}
			}

			// Delete the store value
			downloadStore.delete(download);
			console.log('[useDeleteDownloads] download "%s" deleted', download.title);
		} catch (e) {
			console.error('[useDeleteDownloads] Failed to delete download', e);
		}
	}, [ downloadStore ]);

	const onDeleteItems = useCallback((downloads: DownloadModel[]) => {
		Alert.alert(
			t('alerts.deleteDownloads.title'),
			t('alerts.deleteDownloads.description'),
			[
				{
					text: t('common.cancel'),
					onPress: downloadsSelectionStore.exitEditMode
				},
				{
					text: t('alerts.deleteDownloads.confirm', { downloadCount: downloads.length }),
					onPress: () => {
						Promise.allSettled(downloads.map(deleteItem))
							.finally(downloadsSelectionStore.exitEditMode)
							.catch(err => {
								console.warn('[useDeleteDownloads] failed deleting items', err);
							});
					},
					style: 'destructive'
				}
			]
		);
	}, [ deleteItem, downloadsSelectionStore.exitEditMode, t ]);

	return { deleteItem, onDeleteItems };
};
