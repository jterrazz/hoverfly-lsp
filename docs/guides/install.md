# Install it in your editor

Find your editor, run its lines, and open a file named `something.hoverfly.json`. A mistake in it is
then underlined.

| Editor                                                      | How                         | Node needed |
| ----------------------------------------------------------- | --------------------------- | ----------- |
| [VS Code](#vs-code)                                         | From the Marketplace        | No          |
| [Cursor, Windsurf, VSCodium](#cursor-windsurf-and-vscodium) | From a file                 | No          |
| [Zed](#zed)                                                 | As a dev extension, for now | No          |
| [JetBrains](#jetbrains)                                     | A plugin, with LSP4IJ       | 20 or later |
| [Neovim](#neovim)                                           | A few lines of Lua          | 20 or later |
| [Claude Code](#claude-code)                                 | A plugin folder             | 20 or later |
| [Another client](#any-other-client)                         | `hoverfly-lsp --stdio`      | 20 or later |

## VS Code

```bash
code --install-extension Terrazzoni.hoverfly-lsp-vscode
```

The server is inside the extension. [Its page](../../editors/vscode/README.md) lists the settings.

## Cursor, Windsurf and VSCodium

These editors use the Open VSX registry, where the extension is not published yet. Download the
`.vsix` file from the [latest release](https://github.com/jterrazz/hoverfly-lsp/releases/latest),
then run **Extensions: Install from VSIX** in the command palette.

## Zed

The extension [waits for review](https://github.com/zed-industries/extensions/pull/6477) in Zed's
registry. Until then, clone this repository and load it yourself. You need Rust from `rustup`.

```bash
rustup target add wasm32-wasip2
```

In Zed, run `zed: install dev extension` and choose `editors/zed`. Zed downloads the server.

To color the templates, add `"semantic_tokens": "combined"` to your settings, since Zed turns this
off by default. [Its page](../../editors/zed/README.md) helps when the build fails.

## JetBrains

Search **Hoverfly** under **Settings > Plugins > Marketplace**. If your IDE does not offer it,
[build the file and install it](../../editors/intellij/README.md#build-it-yourself). It works from
version 2025.2, in the free editions too. The IDE installs LSP4IJ with it.

## Neovim

```bash
npm install -g @jterrazz/hoverfly-lsp
```

With Neovim 0.11 or later, add this to your configuration:

```lua
vim.filetype.add({ extension = { hfy = 'json' } })
vim.lsp.config('hoverfly', {
  cmd = { 'hoverfly-lsp', '--stdio' },
  filetypes = { 'json', 'jsonc' },
  root_markers = { '.git' },
})
vim.lsp.enable('hoverfly')
```

An earlier version takes the same command and file types through `nvim-lspconfig`. Templates are
colored with no more setup.

## Claude Code

Claude edits a simulation, sees what it broke, and corrects it in the same turn.
[Install the plugin](../../editors/claude-code/README.md).

## Any other client

```bash
npm install -g @jterrazz/hoverfly-lsp
hoverfly-lsp --version
```

Tell your client to run `hoverfly-lsp --stdio` for `.json` files. All of them is fine: a file that is
not a simulation gets no message. In GitHub Copilot CLI, for example, that is
`~/.copilot/lsp-config.json`:

```json
{
    "lspServers": {
        "hoverfly": {
            "command": "hoverfly-lsp",
            "args": ["--stdio"],
            "fileExtensions": { ".json": "json" }
        }
    }
}
```

An agent that only speaks MCP can reach the server through a bridge, such as
[`mcp-language-server`](https://github.com/isaacphi/mcp-language-server).

## Without a server

An editor that reads JSON Schema can check the shape of a file, though not its matchers or its
templates. Add this line at the top of the simulation:

```json
"$schema": "https://raw.githubusercontent.com/jterrazz/hoverfly-lsp/main/schemas/hoverfly-simulation.json"
```

[The schema's page](../../schemas/README.md) has the other ways to attach it.

## Next

- [Getting started](../start/getting-started.md) gives you a broken file to try.
- [Files and settings](../reference/configuration.md) lists the names a simulation can have.
