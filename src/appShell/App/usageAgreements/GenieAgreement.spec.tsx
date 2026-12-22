import * as React from 'react';
import TestRenderer from 'react-test-renderer';
import { assert } from 'chai';
import UsageAgreement from 'shared/components/UsageAgreement';
import { GenieAgreement } from './GenieAgreement';

describe('GenieAgreement', () => {
    it('is titled Data Use Agreement and lists its caveats without checkboxes', () => {
        const renderer = TestRenderer.create(<GenieAgreement />);
        const props = renderer.root.findByType(UsageAgreement).props;

        assert.equal(props.title, 'Data Use Agreement');
        assert.equal(props.useCheckboxes, false);
        assert.lengthOf(props.clauses, 3);
    });
});
