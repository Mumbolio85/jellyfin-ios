/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 *
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://jestjs.io/"}
 */

import { NavigationContainer } from '@react-navigation/native';
import { render } from '@testing-library/react-native';
import React from 'react';

import { DownloadStatus } from '../../features/downloads/constants/DownloadStatus';
import { useStores } from '../../hooks/useStores';
import DownloadModel from '../../models/DownloadModel';
import DownloadSeriesScreen from '../DownloadSeriesScreen';

const mockSetOptions = jest.fn();
jest.mock('@react-navigation/native', () => {
	const actualNav = jest.requireActual('@react-navigation/native');
	return {
		...actualNav,
		useNavigation: () => ({
			setOptions: mockSetOptions
		}),
		useRoute: () => ({
			params: { groupKey: 'server-id_series-1', groupTitle: 'Show X' }
		})
	};
});

const makeEpisode = (id, name, seasonEpisode) => {
	const model = new DownloadModel(
		{
			Id: id,
			ServerId: 'server-id',
			Name: name,
			SeriesId: 'series-1',
			SeriesName: 'Show X',
			ParentIndexNumber: seasonEpisode[0],
			IndexNumber: seasonEpisode[1]
		},
		'https://example.com/',
		'api-key',
		`${id}.mkv`,
		'https://example.com/download'
	);
	model.status = DownloadStatus.Complete;
	return model;
};

const EP_2 = makeEpisode('ep-2', 'Second', [ 1, 2 ]);
const EP_1 = makeEpisode('ep-1', 'Pilot', [ 1, 1 ]);
const OTHER_SHOW_EP = makeEpisode('other-ep', 'Unrelated', [ 1, 1 ]);
OTHER_SHOW_EP.item.SeriesId = 'series-2';
OTHER_SHOW_EP.item.SeriesName = 'Show Y';

const mockDownloadStore = {
	downloads: new Map([
		[ EP_2.key, EP_2 ],
		[ EP_1.key, EP_1 ],
		[ OTHER_SHOW_EP.key, OTHER_SHOW_EP ]
	]),
	update: jest.fn()
};

const mockDownloadsSelectionStore = {
	isEditMode: false,
	selectedKeys: new Set(),
	enterEditMode: jest.fn(),
	exitEditMode: jest.fn(),
	toggleSelected: jest.fn(),
	toggleGroup: jest.fn()
};

jest.mock('../../hooks/useStores');
useStores.mockImplementation(() => ({
	rootStore: {},
	downloadStore: mockDownloadStore,
	downloadsSelectionStore: mockDownloadsSelectionStore,
	mediaStore: { set: jest.fn() }
}));

describe('DownloadSeriesScreen', () => {
	it('only shows episodes belonging to the requested series, in episode order', () => {
		const { getAllByTestId } = render(
			<NavigationContainer>
				<DownloadSeriesScreen />
			</NavigationContainer>
		);

		const titles = getAllByTestId('title').map(t => t.children.join(''));
		expect(titles).toEqual([ 'Pilot', 'Second' ]);

		expect(mockSetOptions).toHaveBeenCalled();
	});
});
