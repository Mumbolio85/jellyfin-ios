/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import type { MenuAction } from '@react-native-menu/menu';
import React, { useCallback, useContext, useMemo, type FC } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text, ThemeContext } from 'react-native-elements';

import MenuViewButton from '../../../components/MenuViewButton/index.ios';
import { MenuPressEvent } from '../../../components/MenuViewButton/types';
import { useStores } from '../../../hooks/useStores';
import type DownloadModel from '../../../models/DownloadModel';
import { getItemSubtitle } from '../../../utils/baseItem';
import { getIconName } from '../../../utils/Icons';
import { DownloadAction } from '../constants/DownloadAction';
import { DownloadStatus } from '../constants/DownloadStatus';
import { getDownloadItemActions } from '../utils/downloadItemActions';
import type { DownloadTileGroup } from '../utils/groupDownloads';
import { getTileIcon, type DownloadTileCategory } from '../utils/mediaTypeIcon';
import { getTileGradientColors, interpolateColor } from '../utils/tileColor';

const GRADIENT_BAND_COUNT = 75
;
const BOTTOM_FADE_START = 0.85;
const BOTTOM_FADE_AMOUNT = 0.35;

interface DownloadTileProps {
	group: DownloadTileGroup;
	category: DownloadTileCategory;
	onAction: (item: DownloadModel, action: DownloadAction) => void;
	onOpenGroup?: (group: DownloadTileGroup) => void;
	onDeleteGroup?: (group: DownloadTileGroup) => void;
	style?: StyleProp<ViewStyle>;
}

const DownloadTile: FC<DownloadTileProps> = ({
	group,
	category,
	onAction,
	onOpenGroup,
	onDeleteGroup,
	style
}) => {
	const { downloadsSelectionStore } = useStores();
	const { theme } = useContext(ThemeContext);
	const { t } = useTranslation();

	const item = !group.isFolder ? group.items[0] : undefined;
	// Non-Complete leaf tiles (Pending/Downloading) have nothing selectable/openable yet.
	const isPressable = group.isFolder || !!item?.isComplete;
	const isSelected = group.items.every(i => downloadsSelectionStore.selectedKeys.has(i.key));

	const gradientBands = useMemo(() => {
		const [ from, to ] = getTileGradientColors(group.title);
		// Normalized so the rise hits full brightness at BOTTOM_FADE_START rather than capping below it.
		const riseAt = (x: number) => 1 - Math.exp(-x / 0.45);
		const riseAtFadeStart = riseAt(BOTTOM_FADE_START);

		return Array.from({ length: GRADIENT_BAND_COUNT }, (_, i) => {
			const x = i / (GRADIENT_BAND_COUNT - 1);
			let position;
			if (x <= BOTTOM_FADE_START) {
				position = riseAt(x) / riseAtFadeStart;
			} else {
				const f = (x - BOTTOM_FADE_START) / (1 - BOTTOM_FADE_START);
				position = 1 - BOTTOM_FADE_AMOUNT * f * f;
			}
			return interpolateColor(from, to, position);
		});
	}, [ group.title ]);

	const subtitle = useMemo(() => {
		if (group.isFolder) {
			return category === 'music' ?
				t('downloads.trackCount', { count: group.items.length }) :
				t('downloads.episodeCount', { count: group.items.length });
		}
		return item && (getItemSubtitle(item.item) || item.localFilename);
	}, [ category, group.isFolder, group.items.length, item, t ]);

	const onPressTile = useCallback(() => {
		if (downloadsSelectionStore.isEditMode) {
			if (group.isFolder) downloadsSelectionStore.toggleGroup(group.items.map(i => i.key));
			else if (item) downloadsSelectionStore.toggleSelected(item.key);
			return;
		}
		if (group.isFolder) {
			onOpenGroup?.(group);
			return;
		}
		if (item) {
			const defaultAction = getDownloadItemActions(item).find(a => a.isDefault && a.isEnabled && a.isSupported);
			if (defaultAction) onAction(item, defaultAction.id);
		}
	}, [ downloadsSelectionStore, group, item, onAction, onOpenGroup ]);

	const menuActions = useMemo<MenuAction[]>(() => {
		if (group.isFolder) {
			return [{
				id: DownloadAction.Delete,
				title: t('downloads.deleteAll'),
				image: 'trash',
				attributes: { destructive: true }
			}];
		}
		if (!item) return [];
		return getDownloadItemActions(item)
			.filter(a => a.isSupported)
			.map(a => ({
				id: a.id,
				title: t(a.title),
				image: a.image,
				attributes: {
					disabled: !a.isEnabled,
					destructive: a.isDestructive
				}
			}));
	}, [ group, item, t ]);

	const onMenuPress = useCallback(({ nativeEvent }: MenuPressEvent) => {
		if (group.isFolder) {
			if (nativeEvent.event === DownloadAction.Delete) onDeleteGroup?.(group);
			return;
		}
		if (!item) return;
		const action = Object.values(DownloadAction).find(a => a === nativeEvent.event);
		if (action) onAction(item, action);
	}, [ group, item, onAction, onDeleteGroup ]);

	const renderCorner = () => {
		if (downloadsSelectionStore.isEditMode) {
			return (
				<Icon
					testID='select-checkbox'
					name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
					type='ionicon'
					color={isSelected ? theme.colors?.primary : theme.colors?.white}
					disabled={!isPressable}
					onPress={isPressable ? onPressTile : undefined}
					accessibilityRole='checkbox'
					accessibilityState={{ checked: isSelected, disabled: !isPressable }}
				/>
			);
		}

		if (group.isFolder || item?.status === DownloadStatus.Complete) {
			return (
				<View accessible accessibilityRole='button' accessibilityLabel={t('downloads.moreActions')}>
					<MenuViewButton
						testID='menu-view'
						actions={menuActions}
						onPressAction={onMenuPress}
						shouldOpenOnLongPress={false}
					/>
				</View>
			);
		}

		switch (item?.status) {
			case DownloadStatus.Downloading:
				return <ActivityIndicator testID='loading-indicator' color={theme.colors?.black} />;
			case DownloadStatus.Failed:
				return (
					<Icon
						testID='failed-icon'
						name={getIconName('warning')}
						type='ionicon'
						color={theme.colors?.error}
					/>
				);
			case DownloadStatus.Pending:
				return (
					<Icon
						name='cloud-download-outline'
						type='ionicon'
						color={theme.colors?.white}
					/>
				);
			default:
				return (
					<Icon
						name={getIconName('help-circle')}
						type='ionicon'
						color={theme.colors?.white}
					/>
				);
		}
	};

	return (
		<View style={[ styles.tile, style ]}>
			{gradientBands.map((color, i) => (
				<View key={i} style={{ flex: 1, backgroundColor: color }} />
			))}

			{/* The corner control is a sibling rendered on top, not a child, so its taps can't also reach this press area. */}
			<Pressable
				testID='tile'
				onPress={isPressable ? onPressTile : undefined}
				accessibilityLabel={[ group.title, subtitle ].filter(text => !!text).join(', ')}
				style={styles.pressArea}
			>
				<Icon
					testID='watermark-icon'
					name={getTileIcon(category)}
					type='ionicon'
					color={theme.colors?.white}
					size={48}
					containerStyle={styles.watermark}
				/>

				<Text testID='title' style={[ styles.title, { color: theme.colors?.white }]}>
					{group.title}
				</Text>
				{!!subtitle &&
					<Text testID='subtitle' numberOfLines={1} ellipsizeMode='tail' style={[ styles.subtitle, { color: theme.colors?.white }]}>
						{subtitle}
					</Text>
				}
			</Pressable>

			<View testID='corner' style={styles.corner}>
				{renderCorner()}
			</View>

			{group.isFolder &&
				<Icon
					testID='folder-badge'
					name='layers-outline'
					type='ionicon'
					color='#E8E8E8'
					size={16}
					containerStyle={styles.folderBadge}
				/>
			}
		</View>
	);
};

const styles = StyleSheet.create({
	tile: {
		aspectRatio: 2 / 3,
		borderRadius: 8,
		overflow: 'hidden'
	},
	pressArea: {
		...StyleSheet.absoluteFillObject,
		padding: 8,
		justifyContent: 'flex-end'
	},
	watermark: {
		position: 'absolute',
		top: '30%',
		alignSelf: 'center',
		opacity: 0.35
	},
	corner: {
		position: 'absolute',
		top: 4,
		right: 4
	},
	folderBadge: {
		position: 'absolute',
		top: 4,
		left: 4
	},
	title: {
		fontWeight: 'bold'
	},
	subtitle: {
		fontSize: 12
	}
});

DownloadTile.displayName = 'DownloadTile';
export default DownloadTile;
