/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Screens } from '../constants/Screens';
import DownloadScreen from '../screens/DownloadScreen';
import DownloadSeriesScreen, { type DownloadSeriesRouteParams } from '../screens/DownloadSeriesScreen';

export type DownloadsStackParams = {
	[Screens.DownloadsScreen]: undefined;
	[Screens.DownloadSeriesScreen]: DownloadSeriesRouteParams;
};

const DownloadsStack = createStackNavigator<DownloadsStackParams>();

const DownloadsNavigator = () => {
	const { t } = useTranslation();

	return (
		<DownloadsStack.Navigator>
			<DownloadsStack.Screen
				name={Screens.DownloadsScreen}
				component={DownloadScreen}
				options={{
					title: t('headings.downloads')
				}}
			/>
			<DownloadsStack.Screen
				name={Screens.DownloadSeriesScreen}
				component={DownloadSeriesScreen}
				options={({ route }) => ({
					title: route.params.groupTitle
				})}
			/>
		</DownloadsStack.Navigator>
	);
};

DownloadsNavigator.displayName = Screens.DownloadsTab;

export default DownloadsNavigator;
