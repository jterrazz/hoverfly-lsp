import { docs } from '@jterrazz/documentation/config';
import { test } from '@jterrazz/test/config';
import { defineConfig } from '@jterrazz/typescript/config';

export default defineConfig({
    presets: [docs(), test()],
    docs: { public: true },
    typescript: {
        knip: {
            entry: {
                'editors/claude-code/bin/launch.mjs':
                    "Claude Code runs it by the path the plugin's .lsp.json names",
            },
        },
        oxfmt: {
            ignore: {
                'schemas/schemastore-submission/**/*.json':
                    'the JSON bundle checked for submission to SchemaStore',
                'schemas/upstream/schema.json':
                    "a verbatim copy of Hoverfly's official schema, kept byte-identical so the drift diff against upstream stays meaningful",
            },
        },
        roots: {
            assets: 'the logo the README and the editor listings show',
            editors:
                'the thin launcher of each editor: VS Code (a workspace member), Claude Code, IntelliJ and Zed',
            research: {
                reason: 'the research reports the binding decisions D1 to D9 were taken from, kept as written: their prose is the record those decisions cite, and their fences quote upstream Go source, schema and payloads verbatim',
                verbatim: true,
            },
            schemas:
                'the JSON Schema published to SchemaStore, with the upstream baseline the drift watcher compares',
            scripts: 'the generator that projects docs/reference/ from the built analysis package',
        },
    },
});
