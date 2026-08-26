/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * @jest-environment jsdom
 * @jest-environment-options {"url": "https://jestjs.io/"}
 */

import { renderHook } from '@testing-library/react';
import { act } from '@testing-library/react-native';

import { useDownloadsSelectionStore } from '../DownloadsSelectionStore';

describe('DownloadsSelectionStore', () => {
	it('should initialize with default values', () => {
		const store = renderHook(() => useDownloadsSelectionStore((state) => state));

		expect(store.result.current.isEditMode).toBe(false);
		expect(store.result.current.selectedKeys.size).toBe(0);

		act(store.unmount);
	});

	it('should toggle individual selection', () => {
		const store = renderHook(() => useDownloadsSelectionStore((state) => state));

		act(() => {
			store.result.current.toggleSelected('a');
		});
		expect(store.result.current.selectedKeys.has('a')).toBe(true);

		act(() => {
			store.result.current.toggleSelected('a');
		});
		expect(store.result.current.selectedKeys.has('a')).toBe(false);

		act(store.unmount);
	});

	it('should select all keys in a group when any are unselected, and deselect them once all are selected', () => {
		const store = renderHook(() => useDownloadsSelectionStore((state) => state));

		act(() => {
			store.result.current.toggleGroup([ 'a', 'b' ]);
		});
		expect(store.result.current.selectedKeys.has('a')).toBe(true);
		expect(store.result.current.selectedKeys.has('b')).toBe(true);

		act(() => {
			store.result.current.toggleGroup([ 'a', 'b' ]);
		});
		expect(store.result.current.selectedKeys.has('a')).toBe(false);
		expect(store.result.current.selectedKeys.has('b')).toBe(false);

		act(store.unmount);
	});

	it('should clear the selection and edit mode on exitEditMode', () => {
		const store = renderHook(() => useDownloadsSelectionStore((state) => state));

		act(() => {
			store.result.current.enterEditMode();
			store.result.current.toggleSelected('a');
		});
		expect(store.result.current.isEditMode).toBe(true);
		expect(store.result.current.selectedKeys.size).toBe(1);

		act(() => {
			store.result.current.exitEditMode();
		});
		expect(store.result.current.isEditMode).toBe(false);
		expect(store.result.current.selectedKeys.size).toBe(0);

		act(store.unmount);
	});
});
