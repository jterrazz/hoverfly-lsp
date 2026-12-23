# Release the server

Publish a new version of `@jterrazz/hoverfly-lsp` on npm. You create a GitHub release, and a workflow
does the rest. The extensions [follow by hand](publish-editors.md).

## Do it

1. **Try the editors.** Go through [the checks by hand](manual-qa.md), at least in VS Code and IntelliJ.
   A version published on npm cannot be replaced.

2. **Raise the version** in the root `package.json`, `packages/analysis/package.json` and
   `packages/server/package.json`. Merge it.

3. **Create the release.**

    ```bash
    gh release create vX.Y.Z --generate-notes
    gh run watch
    ```

    The workflow checks the code, compares the tag with the versions of the two packages, and publishes.

4. **See that it worked.**

    ```bash
    npm view @jterrazz/hoverfly-lsp version
    ```

    It prints the new version. The release also has a `.vsix` file, the VS Code extension.

5. **Publish the extensions** that need the new server.
   [Each marketplace has its steps](publish-editors.md).

## If it goes wrong

| You see                            | It means                       | Do this                                |
| ---------------------------------- | ------------------------------ | -------------------------------------- |
| `version ... != release ...`       | The tag and a package disagree | Correct the version, and release again |
| `is already published; skipping`   | npm has this version           | Nothing. The `.vsix` is still attached |
| The check fails, nothing published | The code has a problem         | Correct it on `main` first             |

## No password to keep

npm trusts this repository and its `publish.yaml` by name, through OIDC. There is no npm token to store
or to leak. For the same reason, do not rename that file: npm would stop trusting it.

## What a person installs

One package, with the program `hoverfly-lsp` and a single file behind it. The analysis library is
private, and copied inside.

The extensions have their own versions. A marketplace never replaces a version, so a correction there
must be able to move alone.

## Next

- [Publish the editor extensions](publish-editors.md) covers the other registries.
- [Check the editors by hand](manual-qa.md) is step 1, in detail.
