# Hoverfly for Claude Code

Claude Code sees the mistakes it makes in a Hoverfly simulation right after it makes them, and can
correct them in the same turn. You need Node 20 or later.

## Install

No marketplace carries this plugin yet, so you load it from a folder.

1. **Install the server**, and say where it is.

    ```bash
    npm install -g @jterrazz/hoverfly-lsp
    export HOVERFLY_LSP_PATH="$(npm root -g)/@jterrazz/hoverfly-lsp"
    ```

    The second line matters: the plugin does not look among the packages installed with `-g`. Put it in
    your shell profile to keep it.

2. **Start Claude Code with the plugin.**

    ```bash
    git clone https://github.com/jterrazz/hoverfly-lsp.git
    claude --plugin-dir ./hoverfly-lsp/editors/claude-code
    ```

    The plugin is loaded for this session.

3. **Try it.** Ask Claude to change the status in a simulation whose matcher is `contains`, and to
   report what the editor tells it. You read:

    ```text
    HF201
    Unknown matcher "contains": Hoverfly
    panics at match time on unknown matchers
    ```

Claude Code starts language servers only in a folder you trust.

## It sees every JSON file, and speaks about few

Claude Code chooses a server by the last extension, so it cannot tell `orders.hoverfly.json` from
`package.json`. The plugin takes all of `.json`, and `.hfy`. The server then reads the file, and stays
silent unless it [looks like a simulation](../../docs/reference/configuration.md#which-files-are-checked).

## Where the plugin finds the server

It tries these in order, and keeps the first that exists:

1. `HOVERFLY_LSP_PATH`: the server's folder, or its `dist/cli.cjs`.
2. `@jterrazz/hoverfly-lsp` in the `node_modules` of your project.
3. `packages/server/dist/cli.cjs` in this repository, once you have run `npm run build`.

If there is none, it stops with `could not locate the language server bundle`.

## What is in this folder

| File                         | What it does                                     |
| ---------------------------- | ------------------------------------------------ |
| `.claude-plugin/plugin.json` | Names the plugin                                 |
| `.lsp.json`                  | Tells Claude Code which files, and what to start |
| `bin/launch.mjs`             | Finds the server and starts it                   |

The launcher is an `.mjs` file because Claude Code may copy the folder elsewhere. The name alone then
says it is a module, with no `package.json` around it.

## Next

- [Diagnostics](../../docs/reference/diagnostics.md) lists what Claude may be told.
- [Check the editors by hand](../../docs/guides/manual-qa.md#claude-code) is for a change to this plugin.
