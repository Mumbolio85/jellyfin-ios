/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';

import DownloadModel from '../../../../models/DownloadModel';
import { DownloadStatus } from '../../constants/DownloadStatus';
import { groupDownloads } from '../groupDownloads';

const makeDownload = (id, item, status = DownloadStatus.Complete) => {
	const model = new DownloadModel(
		{
			Id: id,
			ServerId: 'server-id',
			MediaType: MediaType.Video,
			...item
		},
		'https://example.com/',
		'api-key',
		`${id}.mkv`,
		'https://example.com/download'
	);
	model.status = status;
	return model;
};

describe('groupDownloads', () => {
	it('returns empty groups for no downloads', () => {
		expect(groupDownloads([])).toEqual({ movies: [], shows: [], music: [] });
	});

	it('puts standalone video items in movies', () => {
		const movie = makeDownload('movie-1', { Name: 'Movie A' });

		const { movies } = groupDownloads([ movie ]);

		expect(movies).toEqual([
			{ key: movie.key, title: 'Movie A', items: [ movie ], isFolder: false }
		]);
	});

	it('folds a series into one folder tile when every episode is complete', () => {
		const ep1 = makeDownload('ep-1', { Name: 'Pilot', SeriesId: 'series-1', SeriesName: 'Show X' });
		const ep2 = makeDownload('ep-2', { Name: 'Second', SeriesId: 'series-1', SeriesName: 'Show X' });

		const { shows } = groupDownloads([ ep1, ep2 ]);

		expect(shows).toEqual([
			{ key: 'server-id_series-1', title: 'Show X', items: [ ep1, ep2 ], isFolder: true }
		]);
	});

	it('keeps incomplete episodes standalone instead of hiding them in the folder', () => {
		const done = makeDownload('ep-1', { Name: 'Pilot', SeriesId: 'series-1', SeriesName: 'Show X' }, DownloadStatus.Complete);
		const downloading = makeDownload('ep-2', { Name: 'Second', SeriesId: 'series-1', SeriesName: 'Show X' }, DownloadStatus.Downloading);

		const { shows } = groupDownloads([ done, downloading ]);

		expect(shows).toEqual([
			{ key: 'server-id_series-1', title: 'Show X', items: [ done ], isFolder: true },
			{ key: downloading.key, title: 'Second', items: [ downloading ], isFolder: false }
		]);
	});

	it('does not create a folder tile when no episode is complete yet', () => {
		const downloading = makeDownload('ep-1', { Name: 'Pilot', SeriesId: 'series-1', SeriesName: 'Show X' }, DownloadStatus.Downloading);
		const failed = makeDownload('ep-2', { Name: 'Second', SeriesId: 'series-1', SeriesName: 'Show X' }, DownloadStatus.Failed);

		const { shows } = groupDownloads([ downloading, failed ]);

		expect(shows).toEqual([
			{ key: downloading.key, title: 'Pilot', items: [ downloading ], isFolder: false },
			{ key: failed.key, title: 'Second', items: [ failed ], isFolder: false }
		]);
	});

	it('folds an album into one folder tile, keyed separately from shows', () => {
		const track1 = makeDownload('track-1', { Name: 'Song A', AlbumId: 'album-1', Album: 'Album Q', MediaType: MediaType.Audio });
		const track2 = makeDownload('track-2', { Name: 'Song B', AlbumId: 'album-1', Album: 'Album Q', MediaType: MediaType.Audio });

		const { music, shows, movies } = groupDownloads([ track1, track2 ]);

		expect(music).toEqual([
			{ key: 'server-id_album-1', title: 'Album Q', items: [ track1, track2 ], isFolder: true }
		]);
		expect(shows).toEqual([]);
		expect(movies).toEqual([]);
	});
});
