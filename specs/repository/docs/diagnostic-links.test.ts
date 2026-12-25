import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

import { DIAGNOSTIC_CATALOG } from '../../../packages/analysis/src/semantic/catalog.data.js';
import type { DiagnosticCode } from '../../../packages/analysis/src/semantic/catalog.data.js';
import { diagnosticHref } from '../../../packages/analysis/src/semantic/diagnostics.js';

function isCode(code: string): code is DiagnosticCode {
    return Object.hasOwn(DIAGNOSTIC_CATALOG, code);
}

describe('diagnostic-links', () => {
    test('sends every code to its own heading in the repository documentation', () => {
        // Given - the headings of the generated diagnostics page, as the links GitHub gives them
        const page = readFileSync(
            new URL('../../../docs/reference/diagnostics.md', import.meta.url),
            'utf8',
        );
        const headings = [...page.matchAll(/^### (?<code>HF\d{3})$/gmu)].map(
            ([, code]) =>
                `https://github.com/jterrazz/hoverfly-lsp/blob/main/docs/reference/diagnostics.md#${code?.toLowerCase()}`,
        );

        // Then - the catalog's links are those, one for one
        const codes = Object.keys(DIAGNOSTIC_CATALOG).filter(isCode).toSorted();
        expect(codes.map(diagnosticHref)).toStrictEqual(headings);
    });
});
