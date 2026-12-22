/**
 * @jest-environment jsdom
 */
import * as React from 'react';
import TestRenderer from 'react-test-renderer';
import { renderNoteWithMailto } from './wsiNoteText';

function render(note: string) {
    return TestRenderer.create(<div>{renderNoteWithMailto(note)}</div>);
}

describe('renderNoteWithMailto', () => {
    it('links the address and keeps the text around it', () => {
        const renderer = render(
            'Reach out with any questions (cdsi@mskcc.org).'
        );
        const link = renderer.root.findByType('a');

        expect(link.props.href).toEqual('mailto:cdsi@mskcc.org');
        expect(link.children).toEqual(['cdsi@mskcc.org']);
        expect(JSON.stringify(renderer.toJSON())).toContain(
            'Reach out with any questions ('
        );
        expect(JSON.stringify(renderer.toJSON())).toContain(').');
    });

    it('leaves a note without an address as plain text', () => {
        const renderer = render('Reach out with any questions.');

        expect(renderer.root.findAllByType('a')).toHaveLength(0);
        expect(renderer.toJSON()).toEqual({
            type: 'div',
            props: {},
            children: ['Reach out with any questions.'],
        });
    });

    it('does not take a contact spelled out in words for an address', () => {
        const renderer = render('Write to cbioportal at googlegroups dot com.');

        expect(renderer.root.findAllByType('a')).toHaveLength(0);
    });
});
