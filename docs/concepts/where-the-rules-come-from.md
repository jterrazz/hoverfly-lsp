# A rule needs proof from Hoverfly itself

When the server underlines a word, Hoverfly must really treat it as wrong. One false alarm, and you
stop reading the others. So each rule comes from Hoverfly's source code, and was compared with a
running Hoverfly.

## The array that looked right

A matcher can pass its result to another one, with `doMatch`. The first version of our own examples
wrote it as an array, in ten files. It looked natural, and our tests passed.

Then each example was imported into a real Hoverfly 1.12.8. It refused them:

```text
Invalid type. Expected: object, given: array
```

The examples were corrected, and the server now reports the array form with `HF102`. Tests that agree
with each other had proved nothing.

## The facts are copied from the Go code

The tables of matchers, helpers and fake data types were written from Hoverfly's Go source, because
its documentation is wrong in several places. The exact commit is `HOVERFLY_COMMIT`, in
`packages/analysis/src/schema/provenance.ts`.

A rule takes a fact from those tables, and never holds its own copy. Otherwise two places could
disagree about what Hoverfly accepts.

## Someone watches Hoverfly

Each Monday, `.github/workflows/watch.yaml` compares today's Hoverfly with that commit: its schema, and
the source files the tables came from. If one has moved, it opens an issue. It changes nothing
itself, since a person has to read what the change means.

## Where to find the evidence

| In `research/`               | What it answers                                                  |
| ---------------------------- | ---------------------------------------------------------------- |
| `01` to `05`                 | The format, the source, the protocol, the editors, earlier tools |
| `06`                         | What the first round got wrong or left open                      |
| `07` to `09`                 | Matcher values, templates, the Claude Code plugin                |
| `10-architect-decisions.md`  | The nine decisions, D1 to D9                                     |
| `11-diagnostic-catalog.md`   | The first list of codes                                          |
| `12-ground-truth-results.md` | The import into a real Hoverfly, file by file                    |

When two reports disagree, `10-architect-decisions.md` wins. After it, a report from the Go source wins
over one from the documentation.

## Where it stops

The comparison with a real Hoverfly was made on 2026-06-11, on the 54 correct examples of that day. It
is not a test that runs again. One of them needs a post-serve action registered first, which no file
can show.

## Next

- [Test](../guides/test.md) explains how those examples hold every rule in place.
- [Develop](../guides/develop.md#add-a-diagnostic) shows how to add a rule, with its proof.
