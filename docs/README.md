# Documentation map

Every page of the manual, by what you came to do. The [README](../README.md) says what the server
is, and why.

## Start

- [Getting started](start/getting-started.md): catch, understand and fix your first mistake.

## Do something

- [Install it in your editor](guides/install.md): VS Code, Zed, JetBrains, Neovim, Claude Code and
  other agents.
- [Develop](guides/develop.md): build the server, find the file to change, add a diagnostic.
- [Test](guides/test.md): what each suite proves, and how to update an expected result.
- [Release](guides/release.md): publish the server to npm.
- [Publish the editor extensions](guides/publish-editors.md): each marketplace, by hand.
- [Check the editors by hand](guides/manual-qa.md): what only a person can see, before a release.

## Understand

- [Architecture](concepts/architecture.md): follow one keystroke from the editor to the underline.
- [Where the rules come from](concepts/where-the-rules-come-from.md): why a message can be trusted.

## Look up

- [Diagnostics](reference/diagnostics.md): every `HFxxx` code, its cause and its message.
- [Template reference](reference/template-reference.md): helpers, fake data types and date formats.
- [Files and settings](reference/configuration.md): file names, settings, command line.
- [Build exceptions](reference/build-exceptions.md): where this repository leaves the usual setup.

The first two are generated from the code, so edit the code and not the page.

## Decisions

- [Decision records](decisions/): the template for a new one. The first nine, D1 to D9, are in
  [the research folder](../research/10-architect-decisions.md).

Each editor also has its own page: [VS Code](../editors/vscode/README.md),
[Zed](../editors/zed/README.md), [JetBrains](../editors/intellij/README.md) and
[Claude Code](../editors/claude-code/README.md).
