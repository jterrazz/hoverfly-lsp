# Hoverfly for Zed

Zed underlines the mistakes in your [Hoverfly](https://hoverfly.io) simulations, completes them and
documents them. The extension only finds the server and starts it.

## Dev install

The extension [waits for review](https://github.com/zed-industries/extensions/pull/6477) in Zed's
registry. Until then, Zed builds it on your machine.

1. **Install Rust with [rustup](https://rustup.rs)**, then add the target Zed builds for.

    ```bash
    rustup target add wasm32-wasip2
    ```

2. **Load the extension.** In Zed's command palette, run `zed: install dev extension` and choose this
   folder, `editors/zed`.

3. **Open a `*.hoverfly.json` file.** The status bar reads **Hoverfly**, and the server starts. The first
   time, Zed downloads it from npm.

## Color the templates

Zed colors JSON, but leaves the server's own colors off. Add this to your settings, then run
`editor: restart language server`:

```json
{
    "languages": {
        "Hoverfly": { "semantic_tokens": "combined" }
    }
}
```

`"combined"` adds the server's colors to Zed's, and `"full"` replaces them.
`dev: open highlights tree view` shows what is applied.

## If it goes wrong

| You see                                                      | It means                                             | Do this                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------- |
| The build fails on `wasm32-wasip2`                           | Zed uses Homebrew's Rust, which lacks this target    | `brew uninstall rust`, or put `~/.cargo/bin` first on `$PATH` |
| The build does not find `cargo`                              | Opened from the Dock, Zed does not have your `$PATH` | Start it from a terminal, with `zed .`                        |
| `could not resolve the '@jterrazz/hoverfly-lsp' npm package` | Zed cannot reach npm                                 | `npm install -g @jterrazz/hoverfly-lsp`                       |
| Templates have no color                                      | The setting above is missing                         | Add it, and restart the server                                |

More is in `~/.local/share/zed/logs/Zed.log`, or in the terminal with `zed --foreground`.

## Which files

Names that end in `hoverfly.json`, `hoverfly-simulation.json` or `hfy`. For others, add them to your
settings:

```json
{
    "file_types": {
        "Hoverfly": ["**/hoverfly/**/*.json"]
    }
}
```

## Where Zed finds the server

1. In your project, at `node_modules/.bin/hoverfly-lsp`.
2. On `$PATH`.
3. In its own copy, which it installs from npm and runs with its own Node.

The first two let you try a server you built: `npm run build`, then `npm link --workspace packages/server`.

The server is not inside the extension, because it could not be read there. Zed runs an extension in a
sandbox that sees only its working folder, and not the folder its files are installed in.

## Work on the extension

| File                             | What it holds                             |
| -------------------------------- | ----------------------------------------- |
| `extension.toml`                 | The name, the server and the JSON grammar |
| `src/lib.rs`                     | How the server is found                   |
| `languages/hoverfly-simulation/` | The file names, and the colors of JSON    |
| `registry-submission/`           | What was sent to Zed's registry           |

```bash
cargo check
cargo build --release --target wasm32-wasip2
```

## Next

- [Check the editors by hand](../../docs/guides/manual-qa.md#zed) after a change here.
- [Publish the editor extensions](../../docs/guides/publish-editors.md#zed) tells how an update reaches Zed.
