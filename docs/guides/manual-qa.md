# Check the editors by hand

No test opens a real editor. Before a release, open these yourself, in VS Code and IntelliJ at least. Go
through the common list in each, then the few checks of its own.

## In every editor

Build first with `npm run build`, at the root.

| Do this                                                                                | You should see                                   |
| -------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Open `testdata/valid/minimal.hoverfly.json`                                            | The language **Hoverfly**, and no message        |
| Open a file named `hoverfly-simulation.json`                                           | The same                                         |
| Open `testdata/invalid/hf4xx/dangling-states.hoverfly.json`                            | `HF401`, `HF402` and `HF403`                     |
| Remove `status` from a response                                                        | An error                                         |
| Rest the pointer on `"glob"` in `testdata/valid/rich-stateful-templated.hoverfly.json` | Its documentation                                |
| Ask for completion in `{ "matcher": "" }`                                              | `exact`, `regex`, `jsonpath` and the others      |
| Write `"templated": true` and `"body": "{{ faker 'Name' }}"`                           | `faker`, the braces and `'Name'` in their colors |
| Open `package.json`                                                                    | No message, no Hoverfly color                    |

## VS Code

Package the extension and install the file, or open `editors/vscode` and press **F5**.

```bash
npm run package --workspace=hoverfly-lsp-vscode
code --install-extension editors/vscode/.artifacts/vsce/*.vsix
```

- [ ] **Developer: Inspect Editor Tokens and Scopes** names a semantic type on `faker`: `function`.
- [ ] With `"hoverfly.trace.server": "verbose"`, the **Hoverfly LSP** output shows the conversation.
- [ ] `hoverfly.server.path`, set to a built `packages/server/dist/cli.cjs`, starts that server.
- [ ] A server installed in the project is used before the one in the extension.
- [ ] Once on Open VSX, it installs from inside Cursor or Windsurf.

## Zed

Put your build on `$PATH` with `npm link --workspace packages/server`, or Zed will download the published
one. Then run `zed: install dev extension` on `editors/zed`.

- [ ] It compiles. Errors are in `~/.local/share/zed/logs/Zed.log`.
- [ ] With `"semantic_tokens": "combined"` and `editor: restart language server`, templates are colored.
      Without the setting, they are not.
- [ ] A server installed in the project is used before the one on `$PATH`.
- [ ] With neither, Zed downloads the server from npm.

## JetBrains

Build the plugin and [install the file](../../editors/intellij/README.md#build-it-yourself).

- [ ] **Hoverfly** is **Running** in the list of language servers.
- [ ] With no Node to be found, the IDE says "Node.js not found".
- [ ] If templates have no color, look for a semantic tokens switch in the server's settings.
- [ ] The [template without a plugin](../../editors/intellij/README.md#without-the-plugin) imports.
- [ ] On Windows, that template starts the server with `cmd /C hoverfly-lsp --stdio`.
- [ ] With an action in `registeredActions`, completion offers it for `postServeAction`.

## Neovim

Use [the configuration](install.md#neovim), with your build on `$PATH`.

- [ ] `:lua vim.diagnostic.open_float()` shows a message on a broken file.
- [ ] `:Inspect` on `faker` shows a group named `@lsp.type.function`.

## Claude Code

[Load the plugin](../../editors/claude-code/README.md), with `HOVERFLY_LSP_PATH` on your build.

- [ ] `claude plugin validate ./editors/claude-code --strict` passes.
- [ ] Ask Claude to edit a broken simulation. It reports the code. On a plain `.json`, it reports none.
- [ ] Load another plugin that also takes `.json`. Both servers still answer. Nobody has tried this yet.

## SchemaStore, once it accepts the schema

- [ ] In an editor with no Hoverfly extension, a `*.hoverfly.json` file is checked.

## Next

- [Release](release.md) is what this list allows you to do.
- [Test](test.md) covers what a machine already checks.
