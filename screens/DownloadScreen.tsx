/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useContext, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, ThemeContext } from 'react-native-elements';
import { SafeAreaView } from 'react-native-safe-area-context';

import ErrorView from '../components/ErrorView';
import { Screens } from '../constants/Screens';
import DownloadGrid, { type DownloadSortMode } from '../features/downloads/components/DownloadGrid';
import DownloadSortButton from '../features/downloads/components/DownloadSortButton';
import { DownloadAction } from '../features/downloads/constants/DownloadAction';
import { DownloadStatus } from '../features/downloads/constants/DownloadStatus';
import { useDeleteDownloads } from '../features/downloads/hooks/useDeleteDownloads';
import type { DownloadTileGroup } from '../features/downloads/utils/groupDownloads';
import { useStores } from '../hooks/useStores';
import type DownloadModel from '../models/DownloadModel';
import { getFilesUri } from '../utils/File';

const DownloadScreen = () => {
	const navigation = useNavigation();
	const { downloadStore, downloadsSelectionStore, mediaStore } = useStores();
	const { t } = useTranslation();
	const { theme } = useContext(ThemeContext);
	const { onDeleteItems } = useDeleteDownloads();
	const [ sortMode, setSortMode ] = useState<DownloadSortMode>('date');

	const downloads = useMemo(() => Array.from(downloadStore.downloads.values()), [ downloadStore.downloads ]);

	const selectedDownloads = useMemo(() => (
		downloads.filter(d => downloadsSelectionStore.selectedKeys.has(d.key))
	), [ downloads, downloadsSelectionStore.selectedKeys ]);

	const onAction = useCallback(async (item: DownloadModel, action: DownloadAction) => {
		// TODO: Allow retrying/removing failed downloads
		if (item.status === DownloadStatus.Failed) return;

		// Verify the download has not been removed from the file system
		const info = await FileSystem.getInfoAsync(item.uri);
		if (!info.exists) {
			if (item.status !== DownloadStatus.Missing) {
				item.status = DownloadStatus.Missing;
				downloadStore.update(item);
			}
			Alert.alert(
				t('alerts.missingDownload.title'),
				t('alerts.missingDownload.description')
			);
			return;
		} else if (item.status === DownloadStatus.Missing) {
			// The download exists so update the status
			item.status = DownloadStatus.Complete;
			downloadStore.update(item);
		}

		switch (action) {
			case DownloadAction.Delete:
				return onDeleteItems([ item ]);
			case DownloadAction.PlayInApp:
				item.isNew = false;
				downloadStore.update(item);
				mediaStore.set({
					isLocalFile: true,
					type: MediaType.Video,
					uri: item.uri
				});
				return;
			case DownloadAction.Share: {
				console.debug('[DownloadScreen] sharing download uri', item.uri);
				Sharing.shareAsync(item.uri)
					.catch(err => {
						console.warn('[DownloadScreen] failed to share', err);
					});
				return;
			}
			case DownloadAction.OpenInFiles: {
				const uri = getFilesUri(item.uri);
				console.debug('[DownloadScreen] opening Files uri', uri);
				Linking.openURL(uri)
					.catch(err => {
						console.warn('[DownloadScreen] failed to open Files', err);
					});
			}
		}
	}, [ downloadStore, mediaStore, onDeleteItems, t ]);

	const onOpenGroup = useCallback((group: DownloadTileGroup) => {
		navigation.navigate(Screens.DownloadSeriesScreen, {
			groupKey: group.key,
			groupTitle: group.title
		});
	}, [ navigation ]);

	const onDeleteGroup = useCallback((group: DownloadTileGroup) => {
		onDeleteItems(group.items);
	}, [ onDeleteItems ]);

	React.useLayoutEffect(() => {
		navigation.setOptions({
			headerLeft: () => (
				downloadsSelectionStore.isEditMode ?
					<Button
						title={t('common.cancel')}
						type='clear'
						onPress={downloadsSelectionStore.exitEditMode}
						style={styles.leftButton}
					/> :
					null
			),
			headerRight: () => (
				downloadsSelectionStore.isEditMode ?
					<Button
						title={t('common.delete')}
						type='clear'
						style={styles.rightButton}
						disabled={selectedDownloads.length < 1}
						onPress={() => {
							onDeleteItems(selectedDownloads);
						}}
					/> :
					<Button
						title={t('common.edit')}
						type='clear'
						style={styles.rightButton}
						disabled={downloadStore.downloads.size < 1}
						onPress={downloadsSelectionStore.enterEditMode}
					/>
			)
		});
	}, [ navigation, downloadsSelectionStore, onDeleteItems, selectedDownloads, downloadStore.downloads, t ]);

	useFocusEffect(
		useCallback(() => {
			downloadStore.downloads
				.forEach(download => {
					if (download.isNew && download.isNew !== !download.isComplete) {
						download.isNew = !download.isComplete;
						downloadStore.update(download);
					}
				});
		}, [ downloadStore.downloads ])
	);

	return (
		<SafeAreaView
			style={{
				...styles.container,
				backgroundColor: theme.colors?.background
			}}
			edges={[ 'right', 'left' ]}
		>
			{downloadStore.downloads.size > 0 ? (
				<ScrollView>
					<View style={styles.sortRow}>
						<Text style={styles.sortLabel}>{t('downloads.sortBy')}</Text>
						<DownloadSortButton sortMode={sortMode} onChange={setSortMode} />
					</View>
					<DownloadGrid
						downloads={downloads}
						sortMode={sortMode}
						onAction={onAction}
						onOpenGroup={onOpenGroup}
						onDeleteGroup={onDeleteGroup}
					/>
				</ScrollView>
			) : (
				<ErrorView
					icon={{
						name: 'download-circle-outline',
						type: 'material-community'
					}}
					heading={t('downloads.noDownloads.heading')}
					message={t('downloads.noDownloads.description')}
				/>
			)}
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1
	},
	leftButton: {
		marginLeft: 8
	},
	rightButton: {
		marginRight: 8
	},
	sortRow: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 15,
		paddingTop: 15
	},
	sortLabel: {
		opacity: 0.6,
		marginRight: 6
	}
});

DownloadScreen.displayName = Screens.DownloadsScreen;

export default DownloadScreen;
