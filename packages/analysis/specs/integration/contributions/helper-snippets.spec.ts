import { describe, expect, test } from 'vitest';

import { completionsAt } from '../__setup__/fourslash.js';
import { integration } from '../integration.specification.js';

function templatedBody(body: string): string {
    return `{"data":{"pairs":[{"request":{"path":[]},"response":{"status":200,"templated":true,"body":"${body}"}}]},"meta":{"schemaVersion":"v5.3"}}`;
}

describe('helper-snippets', () => {
    test('documents an argumentless helper and closes the block after its body stop', async () => {
        // Given - a templated body at the start of an expression
        // When - the editor requests the details and snippets of both kinds of helper
        const result = await integration.call(async () => {
            const items = await completionsAt(templatedBody('{{⟦⟧}}'));
            return items
                .filter(({ label }) => label === 'randomString' || label === 'each')
                .map(({ detail, documentation, insertText }) => ({
                    detail,
                    documentation,
                    insertText,
                }));
        });

        // Then - a plain helper leaves no space and a block numbers its body after its argument
        expect(result.value).toMatch([
            {
                detail: 'randomString · Hoverfly helper',
                documentation: {
                    kind: 'markdown',
                    value: '`randomString`\n\nRandom string. https://docs.hoverfly.io/en/latest/pages/keyconcepts/templating/templating.html\n\nExample: `{{randomString}}`',
                },
                insertText: 'randomString',
            },
            {
                detail: '#each iterable · raymond built-in',
                documentation: {
                    kind: 'markdown',
                    value: "`#each iterable`\n\nBlock: iterate arrays/slices/maps/structs; sets @index/@key/@first/@last and this. https://handlebarsjs.com/guide/builtin-helpers.html\n\nExample: `{{#each (csvAsMap 'pets')}}{{this.name}}{{/each}}`",
                },
                insertText: `each \${1:iterable}}}\${2:body}{{/each`,
            },
        ]);
    });
});
