/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import '../../../../i18n';
import DownloadSortButton from '../DownloadSortButton';

describe('DownloadSortButton', () => {
	it('shows the current sort mode and opens a menu with both options', () => {
		const { getByText, getByTestId } = render(
			<DownloadSortButton sortMode='date' onChange={jest.fn()} />
		);

		expect(getByText('Date Added')).toBeTruthy();
		expect(getByTestId('name')).toBeTruthy();
		expect(getByTestId('date')).toBeTruthy();
	});

	it('calls onChange when a menu option is pressed', () => {
		const onChange = jest.fn();

		const { getByTestId } = render(
			<DownloadSortButton sortMode='date' onChange={onChange} />
		);

		fireEvent.press(getByTestId('name'));
		expect(onChange).toHaveBeenCalledWith('name');
	});
});
