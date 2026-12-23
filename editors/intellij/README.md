# Hoverfly for JetBrains IDEs

IntelliJ IDEA, PyCharm, WebStorm, GoLand and the others underline the mistakes in your
[Hoverfly](https://hoverfly.io) simulations, complete them and document them.

## Install

1. **Search Hoverfly** under **Settings > Plugins > Marketplace**. If your IDE does not offer it,
   [build it yourself](#build-it-yourself).
2. **Accept LSP4IJ** when the IDE asks.
   [LSP4IJ](https://github.com/redhat-developer/lsp4ij) lets any JetBrains IDE talk to a language
   server, the free editions too.
3. **Restart**, then open a `*.hoverfly.json` file. Under
   **Settings > Languages & Frameworks > Language Servers**, **Hoverfly** is **Running**.

The server is inside the plugin. You only need Node 20 or later, to run it.

## Which IDEs

Version 2025.2 or later. JetBrains' own verifier found the plugin compatible with these:

| IDE           | 2025.2          | 2026.1 |
| ------------- | --------------- | ------ |
| IntelliJ IDEA | Yes (Community) | Yes    |
| PyCharm       | Yes (Community) | Yes    |
| WebStorm      | Yes             | Yes    |
| GoLand        | Yes             | Yes    |

It uses only what every JetBrains IDE shares, so others such as PhpStorm, Rider or CLion can install it.
Older versions carry an older Kotlin, and the plugin does not load there.

## If it goes wrong

| You see                          | It means                                       | Do this                                                             |
| -------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------- |
| "Node.js not found"              | The IDE does not see the Node of your terminal | [Tell it where Node is](#tell-it-where-node-is)                     |
| "Hoverfly server bundle missing" | The plugin is damaged                          | Install it again                                                    |
| No color inside `{{ ... }}`      | Some versions of LSP4IJ have a switch for it   | Look for semantic tokens in the settings of the **Hoverfly** server |
| Something else                   | The server says why                            | **View > Tool Windows > LSP**                                       |

## Tell it where Node is

An IDE opened from the Dock does not have your terminal's `PATH`. The plugin looks, in order, at:

1. `HOVERFLY_LSP_NODE`
2. `/opt/homebrew/bin/node`, `/usr/local/bin/node`, `/usr/bin/node`
3. the versions installed by nvm, then fnm, then mise
4. `PATH`
5. on Windows, the usual `nodejs` folders

To choose one yourself on macOS:

```bash
launchctl setenv HOVERFLY_LSP_NODE "$(which node)"
```

Then quit the IDE and open it again.

## Without the plugin

You can keep only LSP4IJ, and start the server you installed yourself.

1. **Install the server.**

    ```bash
    npm install -g @jterrazz/hoverfly-lsp
    ```

2. **Import the template.** In the list of language servers, choose **+**, then the import from a
   template, and take [`template.json`](template.json).

3. **Or fill the form**, if your version has no import:

    | Field       | Value                                                             |
    | ----------- | ----------------------------------------------------------------- |
    | Name        | `Hoverfly`                                                        |
    | Command     | `hoverfly-lsp --stdio`. On Windows, `cmd /C hoverfly-lsp --stdio` |
    | File names  | `*.hoverfly.json`, `*.hfy`, `hoverfly-simulation.json`            |
    | Language ID | `hoverfly-simulation`, for each                                   |

    Do not add `*.json`: the server would be asked about every JSON file you open.

If the IDE says `command not found`, give the full path that `which hoverfly-lsp` prints.

To check `postServeAction`, put your actions in **Initialization options**, starting from
[`initializationOptions.json`](initializationOptions.json).

## Build it yourself

You need JDK 21. From the root of the repository:

```bash
npm install
npm run build
cd editors/intellij/plugin
./gradlew buildPlugin
```

The file is in `editors/intellij/plugin/.artifacts/gradle/distributions/`, named after the version. In the
IDE, open **Settings > Plugins**, choose the gear, then **Install Plugin from Disk**.

If Gradle uses another Java, put the path of your JDK 21 in `JAVA_HOME`.

## Why LSP4IJ

JetBrains has its own support for language servers. LSP4IJ was chosen because it also works in the free
editions, and one plugin then serves everyone.

## Next

- [Diagnostics](../../docs/reference/diagnostics.md) explains every code.
- [Publish the editor extensions](../../docs/guides/publish-editors.md#jetbrains) sends a new version to
  JetBrains.
- [Check the editors by hand](../../docs/guides/manual-qa.md#jetbrains) after a change here.
