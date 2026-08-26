/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 *
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://jestjs.io/"}
 */

import { NavigationContainer } from '@react-navigation/native';
import { act, fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { DownloadStatus } from '../../features/downloads/constants/DownloadStatus';
import { useStores } from '../../hooks/useStores';
import DownloadModel from '../../models/DownloadModel';
import DownloadScreen from '../DownloadScreen';

const mockSetOptions = jest.fn();
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => {
	const actualNav = jest.requireActual('@react-navigation/native');
	return {
		...actualNav,
		useNavigation: () => ({
			setOptions: mockSetOptions,
			navigate: mockNavigate
		})
	};
});

const DOWNLOAD_1 = new DownloadModel(
	{
		Id: 'item-id',
		ServerId: 'server-id',
		Name: 'title'
	},
	'https://example.com/',
	'api-key',
	'file name.mkv',
	'https://example.com/download'
);
DOWNLOAD_1.status = DownloadStatus.Complete;

const DOWNLOAD_2 = new DownloadModel(
	{
		Id: 'item-id-2',
		ServerId: 'server-id',
		Name: 'other title'
	},
	'https://test2.example.com/',
	'api-key',
	'other file name.mkv',
	'https://test2.example.com/download'
);
DOWNLOAD_2.status = DownloadStatus.Complete;

const mockDownloadStore = {
	downloads: new Map([[ DOWNLOAD_1.key, DOWNLOAD_1 ], [ DOWNLOAD_2.key, DOWNLOAD_2 ]]),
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

describe('DownloadScreen', () => {
	it('should render correctly', () => {
		const v = render(
			<NavigationContainer>
				<DownloadScreen />
			</NavigationContainer>
		);

		expect(v.toJSON()).toMatchSnapshot();
		expect(mockSetOptions).toHaveBeenCalled();

		expect(v.getByText('title')).toBeTruthy();
		expect(v.getByText('other title')).toBeTruthy();
	});

	it('should render the empty state when there are no downloads', () => {
		useStores.mockImplementationOnce(() => ({
			rootStore: {},
			downloadStore: { downloads: new Map(), update: jest.fn() },
			downloadsSelectionStore: mockDownloadsSelectionStore,
			mediaStore: { set: jest.fn() }
		}));

		const { getByTestId } = render(
			<NavigationContainer>
				<DownloadScreen />
			</NavigationContainer>
		);

		expect(getByTestId('error-view-heading')).toBeTruthy();
	});

	it('should re-order tiles when the sort mode is toggled', () => {
		const { getByTestId, getAllByTestId } = render(
			<NavigationContainer>
				<DownloadScreen />
			</NavigationContainer>
		);

		act(() => {
			fireEvent.press(getByTestId('name'));
		});

		const titles = getAllByTestId('title').map(t => t.children.join(''));
		expect(titles).toEqual([ 'other title', 'title' ]);
	});
});
