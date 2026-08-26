/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useContext, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, ThemeContext } from 'react-native-elements';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Screens } from '../constants/Screens';
import DownloadTile from '../features/downloads/components/DownloadTile';
import { DownloadAction } from '../features/downloads/constants/DownloadAction';
import { DownloadStatus } from '../features/downloads/constants/DownloadStatus';
import { useDeleteDownloads } from '../features/downloads/hooks/useDeleteDownloads';
import { getAlbumGroupKey, getSeriesGroupKey } from '../features/downloads/utils/groupDownloads';
import { useStores } from '../hooks/useStores';
import type DownloadModel from '../models/DownloadModel';
import { getFilesUri } from '../utils/File';

export interface DownloadSeriesRouteParams {
	groupKey: string;
	groupTitle?: string;
}

const DownloadSeriesScreen = () => {
	const navigation = useNavigation();
	const route = useRoute();
	const { groupKey } = route.params as DownloadSeriesRouteParams;

	const { downloadStore, downloadsSelectionStore, mediaStore } = useStores();
	const { t } = useTranslation();
	const { theme } = useContext(ThemeContext);
	const { onDeleteItems } = useDeleteDownloads();

	const allDownloads = useMemo(() => Array.from(downloadStore.downloads.values()), [ downloadStore.downloads ]);

	const groupItems = useMemo(() => (
		allDownloads
			.filter(d => getSeriesGroupKey(d) === groupKey || getAlbumGroupKey(d) === groupKey)
			.sort((a, b) => (
				(a.item.ParentIndexNumber || 0) - (b.item.ParentIndexNumber || 0) ||
				(a.item.IndexNumber || 0) - (b.item.IndexNumber || 0)
			))
	), [ allDownloads, groupKey ]);

	const category = groupItems[0]?.item.Album ? 'music' : 'show';

	const selectedDownloads = useMemo(() => (
		allDownloads.filter(d => downloadsSelectionStore.selectedKeys.has(d.key))
	), [ allDownloads, downloadsSelectionStore.selectedKeys ]);

	const onAction = useCallback(async (item: DownloadModel, action: DownloadAction) => {
		// TODO: Allow retrying/removing failed downloads
		if (item.status === DownloadStatus.Failed) return;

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
				Sharing.shareAsync(item.uri)
					.catch(err => {
						console.warn('[DownloadSeriesScreen] failed to share', err);
					});
				return;
			}
			case DownloadAction.OpenInFiles: {
				const uri = getFilesUri(item.uri);
				Linking.openURL(uri)
					.catch(err => {
						console.warn('[DownloadSeriesScreen] failed to open Files', err);
					});
			}
		}
	}, [ downloadStore, mediaStore, onDeleteItems, t ]);

	React.useLayoutEffect(() => {
		navigation.setOptions({
			// Leaving headerLeft undefined (not null) when not editing keeps the default back button.
			headerLeft: downloadsSelectionStore.isEditMode ?
				() => (
					<Button
						title={t('common.cancel')}
						type='clear'
						onPress={downloadsSelectionStore.exitEditMode}
						style={styles.leftButton}
					/>
				) :
				undefined,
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
						onPress={downloadsSelectionStore.enterEditMode}
					/>
			)
		});
	}, [ navigation, downloadsSelectionStore, onDeleteItems, selectedDownloads, t ]);

	return (
		<SafeAreaView
			style={{
				...styles.container,
				backgroundColor: theme.colors?.background
			}}
			edges={[ 'right', 'left' ]}
		>
			<ScrollView>
				<View style={styles.grid}>
					{groupItems.map(item => (
						<DownloadTile
							key={item.key}
							group={{ key: item.key, title: item.title, items: [ item ], isFolder: false }}
							category={category}
							onAction={onAction}
						/>
					))}
				</View>
			</ScrollView>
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
	grid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		justifyContent: 'space-between',
		paddingHorizontal: 15,
		paddingTop: 15
	}
});

DownloadSeriesScreen.displayName = Screens.DownloadSeriesScreen;

export default DownloadSeriesScreen;
