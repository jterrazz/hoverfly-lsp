# Hoverfly for VS Code

See the mistakes in your [Hoverfly](https://hoverfly.io) simulations as you type, complete matchers and
template helpers, and read their documentation without leaving the file.

## Install

Search **Hoverfly** in the Extensions view, or run:

```bash
code --install-extension Terrazzoni.hoverfly-lsp-vscode
```

Open a file named `*.hoverfly.json`, `*.hfy` or `hoverfly-simulation.json`. The language indicator, at
the bottom right, reads **Hoverfly**. Your other JSON files are left alone.

Cursor, Windsurf and VSCodium
[install it from a file](https://github.com/jterrazz/hoverfly-lsp/blob/main/docs/guides/install.md#cursor-windsurf-and-vscodium).

## What you get

- **Errors.** Write `"matcher": "contains"` and the word is underlined, because Hoverfly has no such
  matcher and would panic on it.
- **Completion** for matchers, template helpers, fake data types, and your own states and variables.
- **Documentation** when the pointer rests on a field, a matcher or a helper.
- **Colors inside strings.** In `"{{ faker 'Name' }}"`, the helper and the type stand out. VS Code does
  this by default, with any theme.

## Settings

| Setting                      | Type       | What it does                                                           |
| ---------------------------- | ---------- | ---------------------------------------------------------------------- |
| `hoverfly.registeredActions` | `string[]` | The post-serve actions your Hoverfly knows, to complete and check them |
| `hoverfly.server.path`       | `string`   | The absolute path of another server to start. Empty means automatic    |
| `hoverfly.trace.server`      | `enum`     | `off`, `messages` or `verbose`, shown in the **Hoverfly LSP** output   |

## Which server it starts

1. The one in `hoverfly.server.path`, when you set it.
2. The one installed in your project, `node_modules/.bin/hoverfly-lsp`. A team can then share a version.
3. The one inside the extension, so there is always one.

## Build it yourself

From the root of the repository:

```bash
npm install
npm run build
npm run package --workspace=hoverfly-lsp-vscode
code --install-extension editors/vscode/.artifacts/vsce/*.vsix
```

To try a change without packaging, open `editors/vscode` and press **F5**. A second window opens with the
extension in it. `npm run watch --workspace=hoverfly-lsp-vscode` rebuilds as you save.

`npm test --workspace editors/vscode` tests how the server is chosen.
[The checks by hand](https://github.com/jterrazz/hoverfly-lsp/blob/main/docs/guides/manual-qa.md#vs-code)
cover the rest.

## Next

- [Diagnostics](https://github.com/jterrazz/hoverfly-lsp/blob/main/docs/reference/diagnostics.md)
  explains every code.
- [Getting started](https://github.com/jterrazz/hoverfly-lsp/blob/main/docs/start/getting-started.md)
  gives you a broken file to try.
