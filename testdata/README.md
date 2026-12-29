# testdata, the reference corpus

This tree is **the** behavioural contract for the Hoverfly LSP's semantic pipeline
(`packages/analysis/src/semantic/`). It is run by
`packages/analysis/specs/integration/corpus/diagnostics.spec.ts`: every `invalid/` fixture
must produce exactly the diagnostics its sibling `.diagnostics.json` holds, and every `valid/`
fixture **zero** diagnostics end-to-end (parse, then schema, then template, then HFxxx).

## Layout & conventions

```
testdata/
  valid/<domain>/<name>.hoverfly.json              # 0 diagnostics through the full pipeline
  invalid/<domain>/<name>.hoverfly.json            # triggers exactly one HFxxx code (its point)
  invalid/<domain>/<name>.diagnostics.json         # its diagnostics, whole
```

- Fixture files are named `*.hoverfly.json`. The base name describes the fixture's single point
  (e.g. `hf210-domatch-after-glob`, `jwt-on-authorization-header`).
- `<domain>` groups by feature area (`matchers`, `templating`, `response`, `state`, `versions`,
  `realworld`, `globalactions`, `meta`, `parse`) or by code family (`hf2xx`, `hf3xx` and so on).
- Fixtures are realistic API-mocking scenarios: real-looking paths/payloads, small but complete.
- An `invalid/` fixture must trigger **exactly** its intended code (no incidental extra diagnostics).
- A `valid/` fixture producing any diagnostic is either a fixture bug or a validator false-positive:
  fix the fixture or report the bug; never delete the check.

### `doMatch` shape (important)

Hoverfly's official v5.x schema requires `doMatch` to be a **single object**
(`"doMatch": { "matcher": ..., "value": ... }`), recursive. It is **not** an array. Real Hoverfly
v1.12.8 rejects `"doMatch": [ ... ]` with HTTP 400. The entire corpus now uses the object form.

## Regenerating goldens

```bash
TEST_UPDATE=1 npm test
```

Always **review** each regenerated golden: it must contain only the codes the fixture is
designed to trigger. An unexpected extra code means the fixture has a side problem (fix the
fixture); a missing code means a validator gap (report it; do not paper over).

## Counts (this revision)

|           | valid  | invalid (= goldens) |
| --------- | ------ | ------------------- |
| **total** | **60** | **131**             |

Invalid per domain: globalactions 3, hf1xx 3, hf2xx 12, hf3xx 7, hf4xx 1, hf5xx 10, hf6xx 1,
matcher-syntax 8, matchers 27, meta 5, parse 1, response 5, state 4, structure 6, templating 30,
variables 8.

Valid per domain: hf2xx 3, hf4xx 1, hf5xx 3, matcher-syntax 1, matchers 17, realworld 4, response 7,
state 4, structure 2, templating 11, variables 2, versions 3, root 2.

## Coverage matrix (computed, this revision)

**HF codes: count of invalid fixtures triggering each** (target ≥2; HF1xx ≥1;
HF602 is settings-gated and exempt):

```
HF101=2 HF102=2 HF103=3 HF104=3 HF201=3 HF202=3 HF203=9 HF204=3 HF205=2
HF206=3 HF207=3 HF208=3 HF209=2 HF210=3 HF211=3 HF212=1 HF213=2 HF214=2
HF215=1 HF216=1 HF230=2 HF231=2 HF232=1 HF233=1 HF234=1 HF235=1 HF236=1
HF301=2 HF302=2 HF303=2 HF304=2 HF305=2 HF306=2 HF307=3 HF308=2 HF401=4
HF402=3 HF403=3 HF404=1 HF405=1 HF501=3 HF502=5 HF503=4 HF504=5 HF505=3
HF506=3 HF507=3 HF508=8 HF509=3 HF510=3 HF511=2 HF512=3 HF601=3 HF603=2
HF604=1
```

HF602 has none. These have one, below the target:
HF212, HF215, HF216, HF232, HF233, HF234, HF235, HF236,
HF404, HF405, HF604.

- **Matchers**: all 14 registry matchers (`array exact form glob json jsonpartial jsonpath
  jwt jwtjsonpath negate regex xml xmltemplated xpath`) appear in ≥1 valid fixture.
- **Helpers**: all 52 Hoverfly helpers + 8 raymond built-ins are used validly in the valid corpus (60/60).
- **Response fields**: all 11 (`status body bodyFile encodedBody headers templated fixedDelay
  logNormalDelay postServeAction removesState transitionsState`) appear in valid fixtures.

## Ground-truth verification

**Status:** verified against real Hoverfly **v1.12.8** (hoverfly + hoverctl, brew tap, go 1.26.4)
on **2026-06-11**. Each fixture imported via `PUT /api/v2/simulation`. Full log:
`research/12-ground-truth-results.md`.

After the fixes made that day, the 54 `valid/` fixtures of the time import clean against real Hoverfly except
one portability caveat:

- `valid/response/postserveaction-and-fixeddelay.hoverfly.json` references a `postServeAction`
  name (`notifyDownstream`) that is not registered with a stock Hoverfly, so a clean Hoverfly
  returns HTTP 500 at import. This is **runtime-registration state a document-only LSP cannot know**
  (architect decision: unknown `postServeAction` is information-only, gated on the
  `hoverfly.registeredActions` setting). Our pipeline correctly emits zero diagnostics. Kept as a
  valid fixture; the Hoverfly 500 is environmental, not a document defect.

The 10 previously-`valid` fixtures that real Hoverfly rejected for using array-shaped `doMatch`
have been converted to the correct object shape and now import clean.
