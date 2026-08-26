/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { create } from 'zustand';

import { logger } from './middleware/logger';

type State = {
	/** Is the downloads grid in selection mode */
	isEditMode: boolean,

	/** Keys (DownloadModel.key) of the currently selected downloads */
	selectedKeys: Set<string>,
}

type Actions = {
	enterEditMode: () => void,

	/** Turns off selection mode and clears the current selection */
	exitEditMode: () => void,

	toggleSelected: (key: string) => void,

	/** Selects every key if any are unselected, otherwise deselects them all */
	toggleGroup: (keys: string[]) => void,
}

export type DownloadsSelectionStore = State & Actions

const STORE_NAME = 'DownloadsSelectionStore';

const initialState: State = {
	isEditMode: false,
	selectedKeys: new Set()
};

export const useDownloadsSelectionStore = create<State & Actions>()(
	logger(
		(_set, _get) => ({
			...initialState,
			enterEditMode: () => _set({ isEditMode: true }),
			exitEditMode: () => _set({ ...initialState }),
			toggleSelected: key => {
				const selectedKeys = new Set(_get().selectedKeys);
				if (selectedKeys.has(key)) selectedKeys.delete(key);
				else selectedKeys.add(key);
				_set({ selectedKeys });
			},
			toggleGroup: keys => {
				const selectedKeys = new Set(_get().selectedKeys);
				const allSelected = keys.every(k => selectedKeys.has(k));
				keys.forEach(k => {
					if (allSelected) selectedKeys.delete(k);
					else selectedKeys.add(k);
				});
				_set({ selectedKeys });
			}
		}),
		STORE_NAME
	)
);
