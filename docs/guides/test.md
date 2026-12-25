# Test a rule on real examples

Every rule is judged on a folder of simulations, some right and some wrong. Run the tests, add your
example, and record what the server should say about it.

## Run them

```bash
make test
```

It builds first, because one suite talks to the real `hoverfly-lsp` program.

| Where                                                | What it proves                                               |
| ---------------------------------------------------- | ------------------------------------------------------------ |
| `src/**/__tests__/`                                  | One module at a time, in a table of cases                    |
| `packages/analysis/specs/integration/corpus/`        | Errors, completion and hover on every example in `testdata/` |
| `packages/analysis/specs/integration/contributions/` | Hover and completion at each place of a file                 |
| `packages/analysis/specs/integration/semantic/`      | Which files are checked at all                               |
| `packages/server/specs/integration/session/`         | A whole conversation with the built server                   |
| `specs/repository/schemas/`                          | The copies of the schema stay in step                        |
| `specs/repository/docs/`                             | Every code links to its own heading                          |
| `editors/vscode/src/__tests__/`                      | How the extension finds the server                           |

A test that needs only its module goes in `__tests__/`, beside it. One that reads an example, a recorded
result or the built program goes in
`packages/analysis/specs/integration/` or `packages/server/specs/integration/`.

## An example proves one thing

`testdata/` has two sides:

- **`valid/`** must give no message at all. These files protect you from false alarms.
- **`invalid/`** must give exactly the code it was written for. The expected result sits beside it, in
  `<case>.diagnostics.json`.

If a valid example gets a message, either the example is wrong or the rule is. Correct one of them. Do
not delete the example, since it just found a problem.
[The folder's own page](../../testdata/README.md) has the naming.

## Update an expected result

```bash
TEST_UPDATE=1 npm test --workspace packages/analysis
```

Then read each file that changed. The command records whatever the server says, right or wrong.

| You see                    | It means                                    |
| -------------------------- | ------------------------------------------- |
| One code, the one you want | The rule works                              |
| A second code              | The example has another mistake. Correct it |
| No code                    | The rule missed it. Correct the rule        |

## Test a cursor

Completion depends on where you are, so the test says where. Write `⟦⟧` in the example at the place of
the cursor, or `⟦name⟧` when there are several:

```json
{ "matcher": "⟦⟧" }
```

The mark is removed before the file is read. The tool is
`packages/analysis/specs/integration/__setup__/fourslash.ts`.

## What no test sees

- **An editor.** No suite opens VS Code, Zed, IntelliJ or Claude Code. A person does, with
  [this list](manual-qa.md), before a release.
- **A running Hoverfly.** The examples were
  [compared with one](../concepts/where-the-rules-come-from.md#where-it-stops) once. Do it again
  when `HOVERFLY_COMMIT` moves.

## Next

- [Develop](develop.md#add-a-diagnostic) places this step in the whole recipe.
- [Diagnostics](../reference/diagnostics.md) lists the codes an example can aim at.
