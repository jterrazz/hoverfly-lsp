# Hoverfly LSP

[![Result of the last check on GitHub Actions](https://github.com/jterrazz/hoverfly-lsp/actions/workflows/check.yaml/badge.svg)](https://github.com/jterrazz/hoverfly-lsp/actions/workflows/check.yaml)
[![Latest version published on npm](https://img.shields.io/npm/v/@jterrazz/hoverfly-lsp?label=npm)](https://www.npmjs.com/package/@jterrazz/hoverfly-lsp)
[![Latest version on the VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/Terrazzoni.hoverfly-lsp-vscode?label=VS%20Code)](https://marketplace.visualstudio.com/items?itemName=Terrazzoni.hoverfly-lsp-vscode)
[![Published under the MIT license](https://img.shields.io/badge/License-MIT-green.svg)](#license)

See the mistakes in your [Hoverfly](https://hoverfly.io) simulations while you type them,
with completion and documentation, in the editor you already use.

## Why it exists

Hoverfly answers in place of a real API, from a JSON file you write. When that file is
wrong, Hoverfly often does not tell you. Write `contains` as a matcher, a word that sounds
right and does not exist:

```jsonc
{
    "request": {
        "path": [{ "matcher": "contains", "value": "/orders" }],
    },
    "response": { "status": 200 },
}
```

The import succeeds. Hoverfly then panics when a request arrives. Other mistakes are quieter: a
template variable with a typo, or a state nothing sets, and your mock simply never
matches. You edit, import, call, read a 502, and guess.

Here the word is underlined as you type it:

```text
HF201 (error)
Unknown matcher "contains": Hoverfly
panics at match time on unknown matchers
```

## How it works

One program knows the rules of Hoverfly. Editors talk to it through the Language Server
Protocol, the same way they get TypeScript's red underlines.

```text
your editor
     │  the file, as you type
     ▼
hoverfly-lsp
     │  is it a simulation?
     │  is each part right?
     ▼
errors, completion, hover, colors
```

- **It knows the vocabulary**: 14 matchers, 60 template helpers, 210 kinds of fake data, and
  the states and variables of your own file.
- **It reads inside strings.** `{{ Vars.token }}` in a response body is checked, completed and
  colored.
- **It follows Hoverfly's source code**, not only its documentation, which is wrong in places.
  [Where the rules come from](docs/concepts/where-the-rules-come-from.md).
- **It leaves your other JSON alone.** A file that is not a simulation gets no message.

## Install

In VS Code, search **Hoverfly** in the Extensions view, or run:

```bash
code --install-extension Terrazzoni.hoverfly-lsp-vscode
```

Open a file named `something.hoverfly.json`. The language indicator reads **Hoverfly**, and it
works: the server is inside the extension.

For Zed, JetBrains, Neovim, Claude Code and any other client,
[pick your editor](docs/guides/install.md).

## Find your way

| You want to                     | Read                                                       |
| ------------------------------- | ---------------------------------------------------------- |
| Catch your first mistake        | [Getting started](docs/start/getting-started.md)           |
| Use it in another editor        | [Install it in your editor](docs/guides/install.md)        |
| Know what a code means          | [Diagnostics](docs/reference/diagnostics.md)               |
| Name a file or change a setting | [Files and settings](docs/reference/configuration.md)      |
| Look up a template helper       | [Template reference](docs/reference/template-reference.md) |
| Change the server               | [Develop](docs/guides/develop.md)                          |
| See every page                  | [The map](docs/README.md)                                  |

## License

MIT, see [LICENSE](LICENSE).
