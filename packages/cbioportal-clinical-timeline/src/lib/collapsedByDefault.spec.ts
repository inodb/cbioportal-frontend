import { assert } from 'chai';
import { flattenTracks, getTrackUidsCollapsedByDefault } from './helpers';
import { configureTracks } from '../configureTracks';
import { ITimelineConfig, TimelineTrackSpecification } from '../types';

function track(
    type: string,
    uid: string,
    tracks?: TimelineTrackSpecification[]
): TimelineTrackSpecification {
    return { type, uid, items: [], tracks } as TimelineTrackSpecification;
}

function buildTracks(): TimelineTrackSpecification[] {
    return [
        track('BIOBANK TISSUE', 'BIOBANK TISSUE', [
            track('Tumor', 'BIOBANK TISSUE.Tumor'),
        ]),
        track('BIOBANK BIOFLUID', 'BIOBANK BIOFLUID', [
            track('Plasma', 'BIOBANK BIOFLUID.Plasma'),
        ]),
        track('TREATMENT', 'TREATMENT', [track('Chemo', 'TREATMENT.Chemo')]),
    ];
}

const config = ({
    sortOrder: [],
    trackEventRenderers: [
        {
            trackTypeMatch: /^BIOBANK TISSUE$/i,
            configureTrack: (t: TimelineTrackSpecification) => {
                t.collapsedByDefault = true;
            },
        },
    ],
} as any) as ITimelineConfig;

describe('tracks collapsed by default', () => {
    it('marks only the track whose type the config matches', () => {
        const tracks = buildTracks();
        configureTracks(tracks, config);

        assert.isTrue(tracks[0].collapsedByDefault);
        assert.isUndefined(tracks[0].tracks![0].collapsedByDefault);
        assert.isUndefined(tracks[1].collapsedByDefault);
        assert.isUndefined(tracks[2].collapsedByDefault);
    });

    it('collects the uids of marked tracks, nested ones included', () => {
        const tracks = buildTracks();
        configureTracks(tracks, config);
        tracks[2].tracks![0].collapsedByDefault = true;

        assert.deepEqual(getTrackUidsCollapsedByDefault(tracks), [
            'BIOBANK TISSUE',
            'TREATMENT.Chemo',
        ]);
    });

    it('collects nothing when no track is marked', () => {
        assert.deepEqual(getTrackUidsCollapsedByDefault(buildTracks()), []);
    });

    it('leaves the sibling biofluid track expanded', () => {
        const tracks = buildTracks();
        configureTracks(tracks, config);
        const collapsed = getTrackUidsCollapsedByDefault(tracks);
        const uids = flattenTracks(tracks, uid => collapsed.includes(uid)).map(
            d => d.track.uid
        );

        assert.include(uids, 'BIOBANK BIOFLUID.Plasma');
    });

    it('hides the children of a collapsed track but keeps the track itself', () => {
        const tracks = buildTracks();
        configureTracks(tracks, config);
        const collapsed = getTrackUidsCollapsedByDefault(tracks);
        const uids = flattenTracks(tracks, uid => collapsed.includes(uid)).map(
            d => d.track.uid
        );

        assert.include(uids, 'BIOBANK TISSUE');
        assert.notInclude(uids, 'BIOBANK TISSUE.Tumor');
        assert.include(uids, 'TREATMENT');
        assert.include(uids, 'TREATMENT.Chemo');
    });

    it('shows the children again once the track is expanded', () => {
        const tracks = buildTracks();
        configureTracks(tracks, config);
        const uids = flattenTracks(tracks, () => false).map(d => d.track.uid);

        assert.include(uids, 'BIOBANK TISSUE.Tumor');
    });
});
