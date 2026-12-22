import * as React from 'react';
import TestRenderer from 'react-test-renderer';
import { assert } from 'chai';
import UsageAgreement from 'shared/components/UsageAgreement';
import { StudyAgreement } from './StudyAgreement';

function agreementProps() {
    const renderer = TestRenderer.create(<StudyAgreement />);
    return renderer.root.findByType(UsageAgreement).props;
}

function clauseText(clause: JSX.Element): string {
    const renderer = TestRenderer.create(<div>{clause}</div>);
    return JSON.stringify(renderer.toJSON()).replace(/\\"/g, '');
}

describe('StudyAgreement', () => {
    it('is titled Data Use Agreement', () => {
        assert.equal(agreementProps().title, 'Data Use Agreement');
    });

    it('states the five terms, MSK-only data and Biostatistics review last', () => {
        const clauses = agreementProps().clauses;

        assert.lengthOf(clauses, 5);
        assert.include(
            clauseText(clauses[3]),
            'available to MSK investigators only'
        );
        assert.include(
            clauseText(clauses[3]),
            'not to be published or shared with anyone outside of MSK without permission'
        );
        assert.include(
            clauseText(clauses[4]),
            'involve a collaborator from Biostatistics'
        );
        assert.include(
            clauseText(clauses[4]),
            'Department of Pathology when working with pathology images'
        );
    });

    it('asks again for the new terms, with a key of its own', () => {
        assert.equal(
            agreementProps().persistenceKey,
            'private_study_link_warning_dismissed3'
        );
    });
});
