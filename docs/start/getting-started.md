# Catch your first mistake

In five minutes, you will see a broken Hoverfly simulation underlined, fix it with completion, and
have a file with no error left. This page uses VS Code.

## Install the extension

```bash
code --install-extension Terrazzoni.hoverfly-lsp-vscode
```

There is nothing else to install. The server comes with it.

## Write a file with a mistake

Save this as `orders.hoverfly.json`. The name matters: it tells the editor what the file is.

```json
{
    "data": {
        "pairs": [
            {
                "request": {
                    "path": [{ "matcher": "contains", "value": "/orders" }]
                },
                "response": { "status": 200, "body": "[]" }
            }
        ]
    },
    "meta": { "schemaVersion": "v5.3" }
}
```

`"contains"` is underlined. Rest the pointer on it:

```text
HF201
Unknown matcher "contains": Hoverfly
panics at match time on unknown matchers
```

Hoverfly would have imported this file without a word.

## Fix it with completion

Delete `contains`, and ask for completion between the quotes. You see the matchers that exist.
Choose `glob`, and change the value to `*/orders*`, because `glob` uses stars.

The underline goes away. Rest the pointer on `glob` to read what it accepts.

## Break a template

Replace the response with this one:

```json
{
    "status": 200,
    "templated": true,
    "body": "{{ Vars.token }}"
}
```

`Vars.token` is underlined with `HF505`, because the file defines no variable of that name. The
check reads inside the string, where a JSON tool sees only text.

## Next

- [Install it in your editor](../guides/install.md) if VS Code is not yours.
- [Diagnostics](../reference/diagnostics.md) explains every code you may meet.
- [Files and settings](../reference/configuration.md) lists the names a simulation can have.
