# Change the server

Build everything, find the file to open, and add a diagnostic from its code to its page.

## Set up

You need Node 24 to work here. The published server runs on Node 20 and later.

```bash
make install
make build
make test
```

| Command         | What it does                                                |
| --------------- | ----------------------------------------------------------- |
| `make install`  | Installs the exact versions of `package-lock.json`          |
| `make build`    | Builds the library, the server and the VS Code extension    |
| `make test`     | Builds, then runs every test                                |
| `make lint`     | Regenerates the reference pages, then checks code and pages |
| `make fix`      | Repairs format, Markdown and simple lint errors             |
| `make mutation` | Breaks the code on purpose, to see whether a test notices   |
| `make check`    | Lint, tests and mutation                                    |

## Find the file

| To change                        | Open                                                     |
| -------------------------------- | -------------------------------------------------------- |
| A severity or a message          | `packages/analysis/src/semantic/catalog.data.ts`         |
| When a code appears              | Its family in `packages/analysis/src/semantic/rules/`    |
| A matcher, a helper, a data type | `packages/analysis/src/registry/`                        |
| Hover or completion              | `packages/analysis/src/contributions/`                   |
| How a template is read           | `packages/analysis/src/template/`                        |
| What the server offers an editor | `packages/server/src/capabilities.ts`                    |
| How an editor finds the server   | `editors/<editor>/`                                      |
| The schema                       | `packages/analysis/src/schema/` and `schemas/`, together |

## Add a diagnostic

1. **Give it a code.** Add the severity and the message to
   `packages/analysis/src/semantic/catalog.data.ts`. Take a number never used before, because
   [a code keeps its meaning](../concepts/architecture.md#a-message-is-written-once).

2. **Write the rule** in `packages/analysis/src/semantic/rules/`. Build the result with
   `makeDiagnostic()`, on the smallest part the reader must change.
   [The recipe](../../packages/analysis/src/semantic/README.md) has the details.

3. **Show the mistake.** Add a file to `testdata/invalid/`, and if you can its correct twin to
   `testdata/valid/`. Then [record the expected result](test.md#update-an-expected-result).

4. **Test the rule** with rows in its family's table, in
   `packages/analysis/src/semantic/rules/__tests__/`.

5. **Explain it.** Add its cause and its place to `DIAGNOSTIC_PROSE`, in
   `scripts/diagnostic-prose.mjs`, then update the reference pages. The generator stops on a code with
   no explanation.

Say in the commit what proves the rule: a decision, a report, or the path of the Go file.
[Why that matters](../concepts/where-the-rules-come-from.md).

## Update the reference pages

`docs/reference/diagnostics.md` and `docs/reference/template-reference.md` are written by a script, from
the built library. An edit by hand would be lost.

```bash
npm run build
npm run docs:diagnostics
```

Commit the result with your change. `make lint` fails when the pages are behind the code.

## Before you open a pull request

- **In the same commit:** the expected results that moved, the generated pages, and any page your
  change made false.
- **On GitHub,** build, lint, tests and mutation must pass. Mutation looks at the lines you changed
  since `main`.
- **On your machine,** `make check` looks only at the last commit when the tree is clean. For the
  same answer as GitHub, run this in each package you touched:

    ```bash
    npx typescript mutation --since main
    ```

## Next

- [Test](test.md) explains the example files a rule is judged on.
- [Architecture](../concepts/architecture.md) shows how the parts fit.
- [Build exceptions](../reference/build-exceptions.md) answers "why is this one different?".
