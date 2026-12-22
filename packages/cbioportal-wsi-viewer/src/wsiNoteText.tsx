import * as React from 'react';

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

/**
 * A note's text with its email address, if it has one, as a `mailto:` link.
 */
export function renderNoteWithMailto(note: string): React.ReactNode {
    const match = note.match(EMAIL_PATTERN);
    if (!match || match.index === undefined) {
        return note;
    }
    const address = match[0];
    return (
        <>
            {note.slice(0, match.index)}
            <a href={`mailto:${address}`}>{address}</a>
            {note.slice(match.index + address.length)}
        </>
    );
}
