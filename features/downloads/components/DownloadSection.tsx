/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React, { type FC } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-elements';

import type DownloadModel from '../../../models/DownloadModel';
import { DownloadAction } from '../constants/DownloadAction';
import type { DownloadTileGroup } from '../utils/groupDownloads';
import type { DownloadTileCategory } from '../utils/mediaTypeIcon';

import DownloadTile from './DownloadTile';

interface DownloadSectionProps {
	title: string;
	category: DownloadTileCategory;
	groups: DownloadTileGroup[];
	onAction: (item: DownloadModel, action: DownloadAction) => void;
	onOpenGroup: (group: DownloadTileGroup) => void;
	onDeleteGroup: (group: DownloadTileGroup) => void;
}

const DownloadSection: FC<DownloadSectionProps> = ({
	title,
	category,
	groups,
	onAction,
	onOpenGroup,
	onDeleteGroup
}) => {
	if (groups.length < 1) return null;

	return (
		<View testID='section'>
			<Text testID='section-title' h4 style={styles.title}>
				{title}
			</Text>
			<View style={styles.grid}>
				{groups.map(group => (
					<DownloadTile
						key={group.key}
						group={group}
						category={category}
						onAction={onAction}
						onOpenGroup={onOpenGroup}
						onDeleteGroup={onDeleteGroup}
					/>
				))}
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	title: {
		marginHorizontal: 15,
		marginTop: 15
	},
	grid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		justifyContent: 'space-between',
		paddingHorizontal: 15,
		paddingTop: 10
	}
});

DownloadSection.displayName = 'DownloadSection';
export default DownloadSection;
