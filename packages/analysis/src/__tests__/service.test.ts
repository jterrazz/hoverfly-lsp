import { describe, expect, test } from 'vitest';
import { TextDocument } from 'vscode-languageserver-textdocument';

import { createHoverflyLanguageService } from '../service.js';
import type { HoverflyLanguageService } from '../service.js';

const URI = 'file:///orders.hoverfly.json';

function simulation(matcher: string): string {
    return JSON.stringify({
        data: {
            pairs: [
                {
                    request: { method: [{ matcher, value: 'GET' }] },
                    response: { status: 200 },
                },
            ],
        },
        meta: { schemaVersion: 'v5.3' },
    });
}

function opened(text: string): TextDocument {
    return TextDocument.create(URI, 'json', 1, text);
}

async function offersMethods(service: HoverflyLanguageService, document: TextDocument) {
    const position = document.positionAt(document.getText().indexOf('GET') + 1);
    const list = await service.doComplete(document, position);
    return list?.items.some((item) => item.label === 'GET');
}

describe('service', () => {
    test('shares one tree for an unchanged document across all requests, including a BOM', async () => {
        // Given - a simulation with its first UTF-16 position occupied by a byte-order mark
        const service = createHoverflyLanguageService();
        const document = opened(`\uFEFF${simulation('exact')}`);
        const first = service.parse(document);

        // When - validation, completion and hover read the same version
        const diagnostics = await service.doValidation(document);
        const methods = await offersMethods(service, document);
        const position = document.positionAt(document.getText().indexOf('exact') + 1);
        const hover = await service.doHover(document, position);

        // Then - every answer uses the same offsets and the original tree is still current
        expect(diagnostics).toStrictEqual([]);
        expect(methods).toBe(true);
        expect(hover?.range?.start.character).toBe(document.getText().indexOf('exact') - 1);
        expect(service.parse(document)).toBe(first);
    });

    test('an in-place change of either version or text replaces the tree', async () => {
        // Given - an editor updating a document in place
        const service = createHoverflyLanguageService();
        const document = opened(simulation('exact'));
        const initial = service.parse(document);

        // When - only the version changes, then only the text
        TextDocument.update(document, [{ text: simulation('exact') }], 2);
        const second = service.parse(document);
        TextDocument.update(document, [{ text: simulation('regex') }], 2);
        const edited = service.parse(document);

        // Then - the regex matcher no longer suggests HTTP methods
        expect(second).not.toBe(initial);
        expect(edited).not.toBe(second);
        await expect(offersMethods(service, document)).resolves.toBe(false);
        expect(service.parse(document)).toBe(edited);
    });

    test('an edit during validation preserves the range of the original diagnostic', async () => {
        // Given - an unknown matcher and a schema that has yet to load
        const service = createHoverflyLanguageService();
        const text = simulation('unknown');
        const document = opened(text);
        const pending = service.doValidation(document);

        // When - the editor empties the file in place
        TextDocument.update(document, [{ text: '' }], 2);
        const diagnostics = await pending;

        // Then - the first answer still points to the original matcher
        const matcher = diagnostics.find(({ code }) => code === 'HF201');
        expect(matcher?.range.start.character).toBe(text.indexOf('"unknown"'));
    });

    test('a reopened URI at the same version cannot change a completion already in flight', async () => {
        // Given - two opens of one URI at version 1
        const service = createHoverflyLanguageService();
        const original = opened(simulation('exact'));
        const reopened = opened(simulation('regex'));

        // When - the schema resolves after both completions have started
        const answers = await Promise.all([
            offersMethods(service, original),
            offersMethods(service, reopened),
        ]);

        // Then - only the exact matcher offers HTTP methods
        expect(answers).toStrictEqual([true, false]);
    });
});
