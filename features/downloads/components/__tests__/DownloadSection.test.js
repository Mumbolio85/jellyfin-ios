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
import DownloadSection from '../DownloadSection';

jest.mock('../../../../hooks/useStores');
useStores.mockImplementation(() => ({
	downloadsSelectionStore: {
		isEditMode: false,
		selectedKeys: new Set(),
		toggleSelected: jest.fn(),
		toggleGroup: jest.fn()
	}
}));

const makeMovie = (id, name) => {
	const model = new DownloadModel(
		{ Id: id, ServerId: 'server-id', Name: name },
		'https://example.com/',
		'api-key',
		`${id}.mkv`,
		'https://example.com/download'
	);
	model.status = DownloadStatus.Complete;
	return model;
};

describe('DownloadSection', () => {
	it('renders nothing when there are no groups', () => {
		const { toJSON } = render(
			<DownloadSection
				title='Movies'
				category='movie'
				groups={[]}
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		expect(toJSON()).toBeNull();
	});

	it('renders a header and a tile per group', () => {
		const movie = makeMovie('movie-1', 'Movie A');
		const group = { key: movie.key, title: 'Movie A', items: [ movie ], isFolder: false };

		const { getByTestId, getAllByTestId } = render(
			<DownloadSection
				title='Movies'
				category='movie'
				groups={[ group ]}
				onAction={jest.fn()}
				onOpenGroup={jest.fn()}
				onDeleteGroup={jest.fn()}
			/>
		);

		expect(getByTestId('section-title')).toHaveTextContent('Movies');
		expect(getAllByTestId('tile')).toHaveLength(1);
	});
});
