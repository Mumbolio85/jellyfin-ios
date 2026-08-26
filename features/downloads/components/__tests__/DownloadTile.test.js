/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';
import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import '../../../../i18n';
import { useStores } from '../../../../hooks/useStores';
import DownloadModel from '../../../../models/DownloadModel';
import { DownloadAction } from '../../constants/DownloadAction';
import { DownloadStatus } from '../../constants/DownloadStatus';
import DownloadTile from '../DownloadTile';

jest.mock('../../../../hooks/useStores');

const makeDownload = (id, name, status = DownloadStatus.Complete) => {
	const model = new DownloadModel(
		{ Id: id, ServerId: 'server-id', Name: name, MediaType: MediaType.Video },
		'https://example.com/',
		'api-key',
		`${id}.mkv`,
		'https://example.com/download'
	);
	model.canPlay = true;
	model.status = status;
	return model;
};

describe('DownloadTile', () => {
	let mockSelectionStore;

	beforeEach(() => {
		mockSelectionStore = {
			isEditMode: false,
			selectedKeys: new Set(),
			toggleSelected: jest.fn(),
			toggleGroup: jest.fn()
		};
		useStores.mockImplementation(() => ({ downloadsSelectionStore: mockSelectionStore }));
	});

	it('renders a leaf movie tile and plays it on press', () => {
		const movie = makeDownload('movie-1', 'Movie A');
		const group = { key: movie.key, title: 'Movie A', items: [ movie ], isFolder: false };
		const onAction = jest.fn();

		const { getByTestId, queryByTestId } = render(
			<DownloadTile
				group={group}
				category='movie'
				onAction={onAction}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		expect(getByTestId('title')).toHaveTextContent('Movie A');
		expect(queryByTestId('menu-view')).not.toBeNull();
		expect(queryByTestId('folder-badge')).toBeNull();

		fireEvent.press(getByTestId('tile'));
		expect(onAction).toHaveBeenLastCalledWith(movie, DownloadAction.PlayInApp);
	});

	it('renders a folder tile with a Delete All action', () => {
		const ep1 = makeDownload('ep-1', 'Pilot');
		const ep2 = makeDownload('ep-2', 'Second');
		const group = { key: 'series-1', title: 'Show X', items: [ ep1, ep2 ], isFolder: true };
		const onOpenGroup = jest.fn();
		const onDeleteGroup = jest.fn();

		const { getByTestId, getByText } = render(
			<DownloadTile
				group={group}
				category='show'
				onAction={jest.fn()}
				onOpenGroup={onOpenGroup}
				onDeleteGroup={onDeleteGroup}
			/>
		);

		expect(getByTestId('folder-badge')).not.toBeNull();
		expect(getByText('2 Episodes')).toBeTruthy();

		fireEvent.press(getByTestId('tile'));
		expect(onOpenGroup).toHaveBeenCalledWith(group);

		fireEvent.press(getByTestId(DownloadAction.Delete));
		expect(onDeleteGroup).toHaveBeenCalledWith(group);
	});

	it('shows a loading indicator for a downloading item and does not respond to press', () => {
		const downloading = makeDownload('ep-1', 'Pilot', DownloadStatus.Downloading);
		const group = { key: downloading.key, title: 'Pilot', items: [ downloading ], isFolder: false };
		const onAction = jest.fn();

		const { getByTestId } = render(
			<DownloadTile
				group={group}
				category='show'
				onAction={onAction}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		expect(getByTestId('loading-indicator')).not.toBeNull();
		expect(getByTestId('tile').props.onPress).toBeUndefined();
		expect(onAction).not.toHaveBeenCalled();
	});

	it('shows a warning icon for a failed item and still allows selecting it', () => {
		const failed = makeDownload('ep-1', 'Pilot', DownloadStatus.Failed);
		const group = { key: failed.key, title: 'Pilot', items: [ failed ], isFolder: false };
		mockSelectionStore.isEditMode = true;

		const { getByTestId } = render(
			<DownloadTile
				group={group}
				category='show'
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		expect(getByTestId('select-checkbox')).not.toBeNull();

		fireEvent.press(getByTestId('tile'));
		expect(mockSelectionStore.toggleSelected).toHaveBeenCalledWith(failed.key);
	});

	it('toggles every item in a folder as one unit while in edit mode', () => {
		const ep1 = makeDownload('ep-1', 'Pilot');
		const ep2 = makeDownload('ep-2', 'Second');
		const group = { key: 'series-1', title: 'Show X', items: [ ep1, ep2 ], isFolder: true };
		mockSelectionStore.isEditMode = true;

		const { getByTestId } = render(
			<DownloadTile
				group={group}
				category='show'
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		fireEvent.press(getByTestId('tile'));
		expect(mockSelectionStore.toggleGroup).toHaveBeenCalledWith([ ep1.key, ep2.key ]);
	});
});
