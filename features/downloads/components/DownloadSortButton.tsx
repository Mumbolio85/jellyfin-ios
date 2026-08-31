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
import { StyleSheet, View } from 'react-native';
import { Icon, Text, ThemeContext } from 'react-native-elements';

import MenuViewButton from '../../../components/MenuViewButton/index.ios';
import type { MenuPressEvent } from '../../../components/MenuViewButton/types';

import type { DownloadSortMode } from './DownloadGrid';

interface DownloadSortButtonProps {
	sortMode: DownloadSortMode;
	onChange: (sortMode: DownloadSortMode) => void;
}

const DownloadSortButton: FC<DownloadSortButtonProps> = ({ sortMode, onChange }) => {
	const { theme } = useContext(ThemeContext);
	const { t } = useTranslation();

	const actions = useMemo<MenuAction[]>(() => ([
		{ id: 'name', title: t('downloads.sortByName'), state: sortMode === 'name' ? 'on' : 'off' },
		{ id: 'date', title: t('downloads.sortByDate'), state: sortMode === 'date' ? 'on' : 'off' }
	]), [ sortMode, t ]);

	const onPressAction = useCallback(({ nativeEvent }: MenuPressEvent) => {
		if (nativeEvent.event === 'name' || nativeEvent.event === 'date') {
			onChange(nativeEvent.event);
		}
	}, [ onChange ]);

	return (
		<MenuViewButton
			testID='sort-menu'
			title={t('downloads.sortBy')}
			actions={actions}
			onPressAction={onPressAction}
			shouldOpenOnLongPress={false}
		>
			<View testID='sort-button' style={styles.button}>
				<Text style={[ styles.buttonText, { color: theme.colors?.primary }]}>
					{sortMode === 'name' ? t('downloads.sortByName') : t('downloads.sortByDate')}
				</Text>
				<Icon name='chevron-down' type='ionicon' size={14} color={theme.colors?.primary} />
			</View>
		</MenuViewButton>
	);
};

const styles = StyleSheet.create({
	button: {
		flexDirection: 'row',
		alignItems: 'center'
	},
	buttonText: {
		marginRight: 4
	}
});

DownloadSortButton.displayName = 'DownloadSortButton';
export default DownloadSortButton;
