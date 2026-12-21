import { assert } from 'chai';
import {
    flattenTracks,
    getTrackUidsCollapsedByDefault,
    sortNestedTracks,
} from './helpers';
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

describe('sortNestedTracks', () => {
    function dated(type: string, start: number): TimelineTrackSpecification {
        return ({
            type,
            uid: type,
            items: [{ start }],
        } as unknown) as TimelineTrackSpecification;
    }

    it('runs tracks in date order when no order is given', () => {
        const tracks = [dated('B', 20), dated('A', 10)];

        assert.deepEqual(
            sortNestedTracks(tracks).map(t => t.type),
            ['A', 'B']
        );
    });

    it('puts the named types first, in the order given', () => {
        const tracks = [
            dated('Disease Free', 10),
            dated('Primary', 90),
            dated('Tumor Sites', 50),
        ];

        assert.deepEqual(
            sortNestedTracks(tracks, [
                'Primary',
                'Tumor Sites',
                'Disease Free',
            ]).map(t => t.type),
            ['Primary', 'Tumor Sites', 'Disease Free']
        );
    });

    it('keeps unnamed types behind the named ones, in date order', () => {
        const tracks = [
            dated('Later Extra', 80),
            dated('Earlier Extra', 20),
            dated('Primary', 90),
        ];

        assert.deepEqual(
            sortNestedTracks(tracks, ['Primary']).map(t => t.type),
            ['Primary', 'Earlier Extra', 'Later Extra']
        );
    });

    it('matches track types whatever their case or padding', () => {
        const tracks = [dated('Disease Free', 10), dated('  primary  ', 90)];

        assert.deepEqual(
            sortNestedTracks(tracks, ['Primary', 'Disease Free']).map(
                t => t.type
            ),
            ['  primary  ', 'Disease Free']
        );
    });
});
