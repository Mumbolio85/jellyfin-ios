/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { render } from '@testing-library/react-native';
import React from 'react';

import '../../../../i18n';
import { useStores } from '../../../../hooks/useStores';
import DownloadModel from '../../../../models/DownloadModel';
import { DownloadStatus } from '../../constants/DownloadStatus';
import DownloadGrid from '../DownloadGrid';

jest.mock('../../../../hooks/useStores');
useStores.mockImplementation(() => ({
	downloadsSelectionStore: {
		isEditMode: false,
		selectedKeys: new Set(),
		toggleSelected: jest.fn(),
		toggleGroup: jest.fn()
	}
}));

const makeDownload = (id, item) => {
	const model = new DownloadModel(
		{ Id: id, ServerId: 'server-id', ...item },
		'https://example.com/',
		'api-key',
		`${id}.mkv`,
		'https://example.com/download'
	);
	model.status = DownloadStatus.Complete;
	return model;
};

describe('DownloadGrid', () => {
	it('only renders sections that have content', () => {
		const movie = makeDownload('movie-1', { Name: 'Movie A' });

		const { getAllByTestId } = render(
			<DownloadGrid
				downloads={[ movie ]}
				sortMode='name'
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		const titles = getAllByTestId('section-title').map(t => t.children.join(''));
		expect(titles).toEqual([ 'Movies' ]);
	});

	it('sorts by name', () => {
		const movieB = makeDownload('movie-b', { Name: 'Movie B' });
		const movieA = makeDownload('movie-a', { Name: 'Movie A' });

		const { getAllByTestId } = render(
			<DownloadGrid
				downloads={[ movieB, movieA ]}
				sortMode='name'
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		const titles = getAllByTestId('title').map(t => t.children.join(''));
		expect(titles).toEqual([ 'Movie A', 'Movie B' ]);
	});

	it('sorts by date added, most recent first', () => {
		const movieA = makeDownload('movie-a', { Name: 'Movie A' });
		const movieB = makeDownload('movie-b', { Name: 'Movie B' });

		const { getAllByTestId } = render(
			<DownloadGrid
				downloads={[ movieA, movieB ]}
				sortMode='date'
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		const titles = getAllByTestId('title').map(t => t.children.join(''));
		expect(titles).toEqual([ 'Movie B', 'Movie A' ]);
	});
});
