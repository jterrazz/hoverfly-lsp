# Build exceptions

Where this repository leaves the usual setup of `@jterrazz/typescript`, and why. Each package has
its own `studio.config.ts`, and the root one holds the exceptions.

| Exception                                                     | Why                                                                                    |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| The server and the VS Code extension are bundled with esbuild | The protocol packages are CommonJS. One `.cjs` file avoids mixing two module systems   |
| `make lint` regenerates `docs/reference/` first               | The pages come from the built library, which the checker does not build                |
| `schemas/upstream/` is not formatted                          | It is compared byte for byte with Hoverfly's own schema                                |
| `schemas/schemastore-submission/` is not formatted            | It must stay identical to what SchemaStore checks                                      |
| `testdata/` is not formatted                                  | Some files are wrong on purpose, and results are compared exactly                      |
| `research/` is kept as written                                | The decisions quote it                                                                 |
| Packages depend on each other with `*`                        | npm workspaces have no `workspace:*`                                                   |
| `editors/claude-code/bin/launch.mjs` is declared as used      | Claude Code starts it from `.lsp.json`, which the unused-code check cannot see         |
| `overrides` in the root `package.json`                        | Development tools pin a flawed `minimatch`, `qs` or `semver`. Drop each once they move |

The library itself is built the usual way, with `typescript build`.
