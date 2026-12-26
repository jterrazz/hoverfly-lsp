# One brain, and an editor that asks

All the knowledge of Hoverfly is in one library. The server gives it a voice, and each editor only
has to start the server. Follow one keystroke to see the three.

## One keystroke

You type the last letter of `"contains"` in `orders.hoverfly.json`.

```text
the editor
     │  text changed
     ▼
packages/server
     │  check this document
     ▼
packages/analysis
     │
     ├─ is it a simulation?
     ├─ does it fit the schema?
     ├─ do the templates parse?
     └─ do the HF rules agree?
     │
     ▼
HF201, on the word "contains"
```

The library finds no such matcher in its table. The rule for matchers returns `HF201`, with the place
of the word. The server passes it on, and the editor draws the line.

## Three layers, one direction

| Layer               | Package                  | Its job                                       |
| ------------------- | ------------------------ | --------------------------------------------- |
| `packages/analysis` | `@hoverfly-lsp/analysis` | Knows Hoverfly. Reads a text, returns answers |
| `packages/server`   | `@jterrazz/hoverfly-lsp` | Speaks the protocol. Published on npm         |
| `editors/`          | One folder per editor    | Finds the server and starts it                |

An editor uses the server, and the server uses the library. Never the reverse. The library
depends on nothing that speaks a protocol, so it can be tested with a string and no editor. A
transport imported there is the mistake to look for in a review.

The library is private. It is copied into the server's single file, `dist/cli.cjs`, when that is
built, so you install one package.

## Inside the library

Each step has a folder in `packages/analysis/src/`. `service.ts` joins them.

| Folder or file     | What it knows                                                |
| ------------------ | ------------------------------------------------------------ |
| `fingerprint.ts`   | Whether a file is a simulation                               |
| `schema/`          | The JSON Schema, and the Hoverfly version it comes from      |
| `registry/`        | Matchers, helpers, fake data types, HTTP and structure facts |
| `template/`        | Reading `{{ ... }}`, and where each part is in the file      |
| `semantic/`        | The `HFxxx` codes, and a rule file for each family           |
| `contributions/`   | Hover and completion                                         |
| `semantic-tokens/` | Colors                                                       |

Two have notes beside the code: [adding a family of rules](../../packages/analysis/src/semantic/README.md)
and [what hover and completion say](../../packages/analysis/src/contributions/README.md).

## One JSON tree per open document

Diagnostics, colors, hover and completion can share a tree while the version and text stay the
same. Each request keeps its own view of the text while the schema loads. The service uses weak
references so the runtime can reclaim closed documents and even the trees of idle open files.
The next request rebuilds a missing tree. Reopening at the same URI and version starts fresh.
Changing settings creates a new service and checks the open files again.

## A message is written once

`HF201`'s severity and words are in `semantic/catalog.data.ts`, and nowhere else. A rule asks for them
with `makeDiagnostic()`. Two rules can then never describe one code differently, and the
[reference page](../reference/diagnostics.md) is generated from the same place.

A published code keeps its meaning. People search for it, and may have it in their scripts. A new
need gets a new code, and a retired one is not used again.

## The server adapts to the editor

- **Some editors ask for errors, others wait for them.** The server offers both. When an editor can
  ask, it stops sending, so nobody gets them twice.
- **Colors travel as numbers**, each one a position in a list of names. The server takes that list
  from the library as it is. A retyped copy in another order would give every word the wrong color.

## Each editor finds the server its own way

| Editor      | Where the server is                                                     |
| ----------- | ----------------------------------------------------------------------- |
| VS Code     | Inside the extension                                                    |
| JetBrains   | Inside the plugin, which needs LSP4IJ                                   |
| Zed         | In your project, then on `$PATH`, then downloaded from npm              |
| Claude Code | `HOVERFLY_LSP_PATH`, then your project's packages, then this repository |

## The folders that are not a layer

- `testdata/` holds [the files every rule is judged on](../guides/test.md).
- `schemas/` holds the same schema as a file of its own, for editors with no server.
- `docs/reference/` is partly [generated](../guides/develop.md#update-the-reference-pages).
- `research/` holds the evidence for the rules.

## Next

- [Where the rules come from](where-the-rules-come-from.md) explains the tables the library trusts.
- [Develop](../guides/develop.md) names the file for each kind of change.
