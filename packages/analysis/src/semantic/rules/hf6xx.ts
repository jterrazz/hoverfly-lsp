// outside: Hoverfly compiles a delay's urlPattern as a Go RE2 regex (core/models/delay.go,
// delay_log_normal.go), checked with the shared re2js engine HF230 uses; post-serve actions are
// registered at runtime, so HF602 reads the allowlist the settings give and stays silent without
// one.

import type { Diagnostic } from 'vscode-languageserver-types';

import { propValue } from '../ast-access.js';
import { makeDiagnostic } from '../diagnostics.js';
import { isValidRe2 } from '../re2.js';
import type { RuleContext, SemanticRule } from '../rule.js';

function hf601(context: RuleContext): Diagnostic[] {
    const { delays, delaysLogNormal } = context.model.globalActions;
    const out: Diagnostic[] = [];
    for (const delay of [...delays, ...delaysLogNormal]) {
        const { urlPatternNode, urlPattern } = delay;
        if (!urlPatternNode || urlPattern === undefined) {
            continue;
        }
        if (!isValidRe2(urlPattern)) {
            out.push(makeDiagnostic(context.textDocument, 'HF601', urlPatternNode));
        }
    }
    return out;
}

function hf602(context: RuleContext): Diagnostic[] {
    const allow = context.settings.registeredActions;
    if (!allow || allow.length === 0) {
        return [];
    }
    const allowed = new Set(allow);

    const out: Diagnostic[] = [];
    for (const pair of context.model.pairs) {
        const valueNode = propValue(pair.response.node, 'postServeAction');
        if (valueNode?.type !== 'string') {
            continue;
        }
        const action = valueNode.value;
        if (action.length === 0 || allowed.has(action)) {
            continue;
        }
        out.push(makeDiagnostic(context.textDocument, 'HF602', valueNode, { a: action }));
    }
    return out;
}

/** invariant: HF601 reports invalid `urlPattern` values in global delays. */
const hf601DelayPatternRule: SemanticRule = {
    run: hf601,
};

/** invariant: HF602 reports each `postServeAction` outside the configured allowlist. */
const hf602PostServeActionRule: SemanticRule = {
    run: hf602,
};

/** All HF6xx rules. The integrator spreads this into `rules/families.ts#ALL_RULES`. */
export const HF6XX_RULES: readonly SemanticRule[] = [
    hf601DelayPatternRule,
    hf602PostServeActionRule,
];
