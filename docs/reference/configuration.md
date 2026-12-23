# Files and settings

Which files the server checks, what you can set, and how to start it by hand.

## Which files are checked

| File                       | Treated as                                         |
| -------------------------- | -------------------------------------------------- |
| `*.hoverfly.json`          | A simulation, always. The usual name               |
| `*.hfy`                    | A simulation, always. The short name               |
| `hoverfly-simulation.json` | A simulation, always                               |
| Any other JSON             | A simulation if it looks like one, else left alone |

It looks like one when the root has a `data` object and a `meta` object whose `schemaVersion` starts
with `v`. A file with one of the three names and not that shape gets `HF101`, because you probably
meant it to be a simulation.

Your editor decides which files it sends. The VS Code extension sends only the three names.

## The setting

| Name                         | Type       | Default | What it does                                    |
| ---------------------------- | ---------- | ------- | ----------------------------------------------- |
| `hoverfly.registeredActions` | `string[]` | `[]`    | Completes and checks `response.postServeAction` |

A post-serve action is registered when Hoverfly starts, so the file alone cannot tell which exist.
Name yours:

```json
{ "hoverfly.registeredActions": ["notify-warehouse"] }
```

A client that cannot answer `workspace/configuration` sends it at the start, as
`initializationOptions`, without the prefix:

```json
{ "registeredActions": ["notify-warehouse"] }
```

The VS Code extension has [two more settings](../../editors/vscode/README.md#settings), for itself.

## What a severity means

| Severity    | Hoverfly would                                              |
| ----------- | ----------------------------------------------------------- |
| Error       | Refuse the file, panic, or never match, without telling you |
| Warning     | Accept it, though it is almost surely a mistake             |
| Information | Accept it. There is a newer or clearer way                  |
| Hint        | Accept it. A matter of style                                |

Every code starts with `HF`, and its first digit gives the family: 1 structure, 2 matchers,
3 response, 4 state, 5 templates, 6 global actions. A code never changes its meaning, so you can
search for one safely. [All the codes](diagnostics.md).

## The command

```text
hoverfly-lsp [transport] [options]
```

| Argument          | What it does                                  |
| ----------------- | --------------------------------------------- |
| `--stdio`         | Talks over standard input and output. Default |
| `--node-ipc`      | Talks to a parent Node process                |
| `--socket=PORT`   | Talks over a TCP socket                       |
| `--pipe=NAME`     | Talks over a named pipe                       |
| `--version`, `-v` | Prints the version                            |
| `--help`, `-h`    | Prints the help                               |

It needs Node 20 or later. It opens no file and no network connection of its own, and remembers
nothing once closed.

## Colors

Your editor colors the JSON. The server colors what a JSON grammar cannot see: matcher names, and
the helpers, paths and data types inside `{{ ... }}`. It uses the standard token types, so any theme
works.

| Editor          | Colors from the server                                    |
| --------------- | --------------------------------------------------------- |
| VS Code, Neovim | On                                                        |
| JetBrains       | On. Some versions of LSP4IJ have a switch for each server |
| Zed             | Off, until you set `"semantic_tokens": "combined"`        |
