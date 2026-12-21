import {
    allResultValuesAreNumerical,
    configureMskTimeline,
    isMskPortalHostname,
} from 'pages/patientView/timeline/timeline_helpers';
import {
    ITimelineConfig,
    TimelineTrackSpecification,
} from 'cbioportal-clinical-timeline';
import { assert } from 'chai';
import { TimelineEvent } from 'cbioportal-clinical-timeline';

describe('#allResultValuesAreNumerical', () => {
    var events = [] as TimelineEvent[];

    beforeEach(() => {
        events = [
            {
                event: {
                    attributes: [{ key: 'RESULT', value: '0.6' }],
                },
            },
            {
                event: {
                    attributes: [{ key: 'RESULT', value: '10' }],
                },
            },
        ] as TimelineEvent[];
    });

    it('catches all numerical condition', () => {
        assert.isTrue(allResultValuesAreNumerical(events));
    });

    it('catches non numerical', () => {
        events.push({
            event: {
                attributes: [{ key: 'RESULT', value: 'S' }],
            },
        } as TimelineEvent);
        assert.isFalse(allResultValuesAreNumerical(events));
    });

    it('handles zero as numeric', () => {
        events.push({
            event: {
                attributes: [{ key: 'RESULT', value: '0' }],
            },
        } as TimelineEvent);
        assert.isTrue(allResultValuesAreNumerical(events));
    });

    it('catches missing RESULT attribute', () => {
        events.push(({
            event: {
                attributes: [],
            },
        } as any) as TimelineEvent);
        assert.isFalse(allResultValuesAreNumerical(events));
    });
});

describe('#isMskPortalHostname', () => {
    it('recognises the MSK portals', () => {
        [
            'cbioportal.mskcc.org',
            'private.cbioportal.mskcc.org',
            'triage.cbioportal.mskcc.org',
            'beta.cbioportal.mskcc.org',
            'CBIOPORTAL.MSKCC.ORG',
        ].forEach(hostname =>
            assert.isTrue(isMskPortalHostname(hostname), hostname)
        );
    });

    it('leaves other portals alone', () => {
        [
            'www.cbioportal.org',
            'genie.cbioportal.org',
            'localhost',
            'mskcc.org.example.com',
            'notmskcc.org.uk',
        ].forEach(hostname =>
            assert.isFalse(isMskPortalHostname(hostname), hostname)
        );
    });
});

describe('#configureMskTimeline', () => {
    function configure(): ITimelineConfig {
        const config = { trackEventRenderers: [] } as any;
        configureMskTimeline(config);
        return config;
    }

    function apply(config: ITimelineConfig, type: string) {
        const track = { type, uid: type, items: [] } as any;
        config
            .trackEventRenderers!.filter(renderer =>
                renderer.trackTypeMatch.test(type)
            )
            .forEach(renderer => renderer.configureTrack(track));
        return track as TimelineTrackSpecification;
    }

    it('starts the Biobank Tissue track collapsed', () => {
        assert.isTrue(apply(configure(), 'BIOBANK TISSUE').collapsedByDefault);
    });

    it('leaves the Biobank Biofluid track expanded', () => {
        assert.isUndefined(
            apply(configure(), 'BIOBANK BIOFLUID').collapsedByDefault
        );
    });

    it('orders the Diagnosis sub-tracks', () => {
        assert.deepEqual(apply(configure(), 'DIAGNOSIS').nestedTrackSortOrder, [
            'Primary',
            'Progression (Clinical Notes)',
            'Progression (Radiology Reports)',
            'Tumor Sites',
            'Disease Free',
            'ECOG-KPS Score',
        ]);
    });

    it('keeps the existing renderers', () => {
        const config = { trackEventRenderers: [] } as any;
        configureMskTimeline(config);

        assert.equal(config.trackEventRenderers.length, 2);
    });
});
