# Publish the editor extensions

Each editor has its own registry, and each is published by hand. Do it after
[the server is on npm](release.md).

| Extension        | Registry                        | State                                                               |
| ---------------- | ------------------------------- | ------------------------------------------------------------------- |
| VS Code          | Visual Studio Marketplace       | Published                                                           |
| The same `.vsix` | Open VSX, for Cursor and others | Not published yet                                                   |
| JetBrains        | JetBrains Marketplace           | Sent                                                                |
| Zed              | `zed-industries/extensions`     | [In review](https://github.com/zed-industries/extensions/pull/6477) |
| Claude Code      | None                            | Loaded from a folder                                                |
| JSON Schema      | SchemaStore                     | Not sent yet                                                        |

## VS Code and Open VSX

Raise the version in `editors/vscode/package.json`, build, and send the same file to both. Cursor,
Windsurf and VSCodium cannot use Microsoft's registry.

```bash
npm run build
npm run package --workspace=hoverfly-lsp-vscode
npx @vscode/vsce login Terrazzoni   # once
npx @vscode/vsce publish --packagePath \
  editors/vscode/.artifacts/vsce/*.vsix
npx ovsx publish editors/vscode/.artifacts/vsce/*.vsix \
  -p "$OVSX_TOKEN"
```

The first login asks for an Azure DevOps token with the scope **Marketplace: Manage**. Packaging warns
that it finds no `LICENSE` in the folder. The repository has one at its root, and the warning blocks
nothing.

## JetBrains

You need JDK 21. Raise `pluginVersion` in `editors/intellij/plugin/gradle.properties`.

If you regenerate the Gradle wrapper, remove the obsolete ShellCheck directives from the
generated launcher. Run `shellcheck gradlew` with ShellCheck 0.12 or later and verify
`./gradlew --version` from the plugin folder.

```bash
npm run build
cd editors/intellij/plugin
./gradlew buildPlugin
./gradlew verifyPlugin    # optional, about 2 GB at first
export JETBRAINS_MARKETPLACE_TOKEN=...
./gradlew publishPlugin
```

`verifyPlugin` tries the plugin against several IDEs. Create the token on
[your JetBrains page](https://plugins.jetbrains.com/author/me/tokens). JetBrains signs the plugin, so you
do not. A new publisher sends the first version from the website, and JetBrains reviews it.

## Zed

Zed's registry is a repository. It points to a commit of this one, and builds the extension itself.
[The submission page](../../editors/zed/registry-submission/SUBMISSION.md) has every step.

For an update, raise the version in `editors/zed/extension.toml`, then change the commit and the version
in your fork of the registry.

## Claude Code

The plugin has its manifest, `plugin.json`. A marketplace also needs a `marketplace.json`, which does not
exist here yet. Until then, people [load the folder](../../editors/claude-code/README.md). Raise the
version in `editors/claude-code/.claude-plugin/plugin.json` when it changes.

## SchemaStore

SchemaStore gives a schema to every editor that reads its catalog.
[The submission](../../schemas/schemastore-submission/SUBMISSION.md) is ready to send.

## Next

- [Check the editors by hand](manual-qa.md) comes before any of these.
- [Install it in your editor](install.md) is the page to correct once a registry accepts one.
