import { AsyncLocalStorage } from 'node:async_hooks';
import { getLanguageService } from 'vscode-json-languageservice';
import type {
    CompletionList,
    Diagnostic,
    Hover,
    JSONDocument,
    JSONWorkerContribution,
    LanguageService,
    Position,
} from 'vscode-json-languageservice';
import { TextDocument } from 'vscode-languageserver-textdocument';

import { createHoverflyContribution, SCHEMA_HOVER } from './contributions/hoverfly-contribution.js';
import { getTemplateCompletions } from './contributions/template-completion.js';
import { getTemplateHover } from './contributions/template-hover.js';
import { hasHoverflyFilename, isHoverflySimulationAst } from './fingerprint.js';
import { hoverflySchema } from './schema/bundled-schema.js';
import { applyHF102Layer, createRuleContext, runRules, sortByRange } from './semantic/engine.js';
import type { HoverflyServiceSettings } from './semantic/rule.js';
import { ALL_RULES } from './semantic/rules/families.js';
import { hf101NotASimulation } from './semantic/rules/hf1xx.js';

const SCHEMA_URI =
    hoverflySchema.$id ??
    'https://raw.githubusercontent.com/jterrazz/hoverfly-lsp/main/packages/analysis/src/schema/hoverfly.schema.json';

const SCHEMA_TEXT = JSON.stringify(hoverflySchema);

// outside: contributions receive a URI after schema resolution. Two requests for that URI can
// overlap, so a contribution must see the tree of its own request.
const requestedTree = new AsyncLocalStorage<JSONDocument>();

type Snapshot = {
    normalized: TextDocument;
    parsed?: WeakRef<JSONDocument>;
    text: string;
};

// outside: many editors save JSON behind a UTF-8 byte-order mark.
const BOM = '﻿';

// outside: the JSON parser reads a leading BOM as an unexpected token and builds no root, so a
// valid simulation would fail the D3 fingerprint; a space in its place is skipped as whitespace and
// keeps every UTF-16 offset.
function snapshotOf(document: TextDocument, text: string): TextDocument {
    return TextDocument.create(
        document.uri,
        document.languageId,
        document.version,
        text.startsWith(BOM) ? ` ${text.slice(BOM.length)}` : text,
    );
}

// value: many simulations can stay open in the editor. Let the collector reclaim the
// tree of an idle document without waiting for the editor to close it.
function parsedTree(snapshot: Snapshot, service: LanguageService): JSONDocument {
    let parsed = snapshot.parsed?.deref();
    if (parsed === undefined) {
        parsed = service.parseJSONDocument(snapshot.normalized);
        snapshot.parsed = new WeakRef(parsed);
    }
    return parsed;
}

/** The language service: vscode-json-languageservice on the bundled Hoverfly schema, with the Hoverfly contribution and rules. */
export type HoverflyLanguageService = {
    /** Parse a document into an error-recovering JSON AST (reused across the other calls). */
    parse: (document: TextDocument) => JSONDocument;
    /** Diagnostics of a document: the D3 gate, the schema's as HF102 and the HFxxx rules', sorted by range. */
    doValidation: (document: TextDocument, jsonDocument?: JSONDocument) => Promise<Diagnostic[]>;
    /** Schema-driven completion at a position. */
    doComplete: (
        document: TextDocument,
        position: Position,
        jsonDocument?: JSONDocument,
    ) => Promise<CompletionList | null>;
    /** Schema-driven hover at a position. */
    doHover: (
        document: TextDocument,
        position: Position,
        jsonDocument?: JSONDocument,
    ) => Promise<Hover | null>;
};

function jsonServiceWith(contributions: JSONWorkerContribution[]): LanguageService {
    const service = getLanguageService({
        contributions,
        schemaRequestService: async (uri: string): Promise<string> => {
            if (uri === SCHEMA_URI) {
                return SCHEMA_TEXT;
            }
            throw new Error(`Unknown schema URI: ${uri}`);
        },
    });
    service.configure({
        validate: true,
        allowComments: false,
        schemas: [{ uri: SCHEMA_URI, fileMatch: ['*.json', '*.hfy'] }],
    });
    return service;
}

// invariant: a document that is no simulation answers nothing (HF101 alone when its name claims
// Hoverfly), so a non-simulation file gets no schema or semantic noise.
async function validated(
    { document, parsed }: { document: TextDocument; parsed: JSONDocument },
    service: LanguageService,
    settings: HoverflyServiceSettings,
): Promise<Diagnostic[]> {
    // value: the fingerprint reads the error-recovering AST, not JSON.parse, so a broken but
    // recognisable simulation still gets its diagnostics.
    if (!isHoverflySimulationAst(parsed.root)) {
        return hasHoverflyFilename(document.uri) ? [hf101NotASimulation(document)] : [];
    }
    const schemaDiagnostics = await service.doValidation(document, parsed);
    const semanticDiagnostics = runRules(ALL_RULES, createRuleContext(document, parsed, settings));
    return sortByRange([
        ...applyHF102Layer(schemaDiagnostics, semanticDiagnostics),
        ...semanticDiagnostics,
    ]);
}

/** Creates the Hoverfly language service; the bundled schema is resolved offline, never from the network or the disk. */
export function createHoverflyLanguageService(
    contributions: JSONWorkerContribution[] = [],
    settings: HoverflyServiceSettings = {},
): HoverflyLanguageService {
    // invariant: closing the document releases its snapshot. A second open starts fresh even if
    // the editor reuses the same URI and version.
    const snapshots = new WeakMap<TextDocument, Snapshot>();
    const schema = jsonServiceWith([]);
    const service = jsonServiceWith([
        createHoverflyContribution(settings, () => requestedTree.getStore()),
        ...contributions,
    ]);

    function opened(
        document: TextDocument,
        jsonDocument?: JSONDocument,
    ): { normalized: TextDocument; parsed: JSONDocument } {
        const text = document.getText();
        let snapshot = snapshots.get(document);
        if (snapshot?.normalized.version !== document.version || snapshot.text !== text) {
            snapshot = { normalized: snapshotOf(document, text), text };
            snapshots.set(document, snapshot);
        }
        return {
            normalized: snapshot.normalized,
            parsed: jsonDocument ?? parsedTree(snapshot, service),
        };
    }

    return {
        parse: (document) => opened(document).parsed,
        doValidation: async (document, jsonDocument) => {
            const { normalized, parsed } = opened(document, jsonDocument);
            return await validated({ document: normalized, parsed }, service, settings);
        },
        doComplete: async (document, position, jsonDocument) => {
            const { normalized, parsed } = opened(document, jsonDocument);
            // invariant: inside a templatable string the template completions replace the schema's
            // (the cursor is inside a JSON string value), and they are computed here, where the
            // position is known.
            const templateItems = getTemplateCompletions(normalized, parsed, position);
            return templateItems === undefined
                ? await requestedTree.run(parsed, () =>
                      service.doComplete(normalized, position, parsed),
                  )
                : { isIncomplete: false, items: templateItems };
        },
        doHover: async (document, position, jsonDocument) => {
            const { normalized, parsed } = opened(document, jsonDocument);
            const hover =
                getTemplateHover(normalized, parsed, position) ??
                (await requestedTree.run(parsed, () =>
                    service.doHover(normalized, position, parsed),
                ));
            return hover?.contents === SCHEMA_HOVER
                ? await schema.doHover(normalized, position, parsed)
                : hover;
        },
    };
}
