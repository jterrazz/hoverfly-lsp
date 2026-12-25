import type { ASTNode } from 'vscode-json-languageservice';
import type { TextDocument } from 'vscode-languageserver-textdocument';
import type { Diagnostic, Range } from 'vscode-languageserver-types';

import { DIAGNOSTIC_CATALOG, DIAGNOSTIC_SOURCE } from './catalog.data.js';
import type { CatalogEntry, DiagnosticCode } from './catalog.data.js';

/** The published page a code's `codeDescription.href` points at. */
export function diagnosticHref(code: DiagnosticCode): string {
    return `https://github.com/jterrazz/hoverfly-lsp/blob/main/docs/reference/diagnostics.md#${code.toLowerCase()}`;
}

/** Fills a template's `{placeholder}` slots from args; a missing one stays as written, and it never throws. */
export function formatMessage(
    template: string,
    args: Readonly<Record<string, unknown>> = {},
): string {
    return template.replaceAll(/\{(?<key>\w+)\}/gu, (match: string, key: string) => {
        if (Object.hasOwn(args, key)) {
            return String(args[key]);
        }
        return match;
    });
}

function isAstNode(target: ASTNode | Range): target is ASTNode {
    return 'offset' in target;
}

/** A target for a diagnostic range: either an AST node (span = offset..offset+length) or a Range. */
export type RangeTarget = ASTNode | Range;

/** Convert an AST node's offset/length span to an LSP Range via the document. */
export function nodeRange(document: TextDocument, node: ASTNode): Range {
    return {
        start: document.positionAt(node.offset),
        end: document.positionAt(node.offset + node.length),
    };
}

/** Resolve a {@link RangeTarget} to a concrete Range. */
export function resolveRange(document: TextDocument, target: RangeTarget): Range {
    return isAstNode(target) ? nodeRange(document, target) : target;
}

/**
 * Build a catalog-backed {@link Diagnostic}.
 *
 * @param document the source document (for offset to position).
 * @param code     the HFxxx code; pulls severity and template from the catalog.
 * @param target   the AST node to point at, or an explicit Range.
 * @param args     template substitution args (`{name}` reads args.name). For passthrough codes
 *                 (HF102/HF307/HF502) pass the full text as `{ message }` / `{ explain }`.
 */
export function makeDiagnostic(
    document: TextDocument,
    code: DiagnosticCode,
    target: RangeTarget,
    args: Readonly<Record<string, unknown>> = {},
): Diagnostic {
    const entry: CatalogEntry = DIAGNOSTIC_CATALOG[code];
    return {
        code,
        source: DIAGNOSTIC_SOURCE,
        severity: entry.severity,
        range: resolveRange(document, target),
        message: formatMessage(entry.messageTemplate, args),
        codeDescription: { href: diagnosticHref(code) },
    };
}
