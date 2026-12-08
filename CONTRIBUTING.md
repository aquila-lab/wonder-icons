# Contributing

Thanks for helping. Icon requests, bug reports and fixes to existing drawings are all welcome. New drawings are welcome too, but open an [icon request](https://github.com/aquila-lab/wonder-icons/issues/new?template=icon-request.yml) first: Wonder's designers review every drawing so the set stays consistent.

## Setup

Use the Node version in `.nvmrc` (24), then:

```sh
npm ci
npm run check   # check the sources, build every package, test, lint the packages
```

## Adding or changing an icon

1. **Draw it at 16, 20 and 24px**, each on its own pixel grid, not scaled from another size.
2. **Save each size** as `icons/<size>/<name>.svg`, using this template:

   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
     <path d="…" fill="currentColor"/>
   </svg>
   ```

   - For an outline drawn with strokes, use `stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"` on the path instead of `fill`.
   - Keep the file flat: shapes (`path`, `circle`, `rect`, `ellipse`, `line`, `polyline`, `polygon`) directly inside `<svg>`, with no groups, masks, text or embedded images.
   - Paint only with `currentColor`. A status dot may use `var(--wonder-icon-accent, …)`. Never use a fixed colour.
   - Don't hand-optimise: the build runs [SVGO](svgo.config.mjs) on the published copies, so the source stays easy to edit.
3. **Describe it** in `metadata/<name>.json`:

   ```json
   {
     "$schema": "../icon.schema.json",
     "categories": ["actions"],
     "tags": ["add", "new"]
   }
   ```

   - `categories`: one or more keys from [`categories.json`](categories.json), main category first.
   - `tags`: other words people search for. Leave out words already in the name.
   - `sizes`: only when the icon isn't drawn at all of 16, 20 and 24, listing exactly the sizes it is drawn at.
4. **Run `npm run check`.** It names the file and the fix for every rule a source breaks. Commit the regenerated `assets/` preview.
5. **Record new exports** with `npm run test:update-exports`, and commit `test/exports.json`.
6. **Add a changeset** with `npx changeset`: minor for a new icon, patch for a redraw.

## Naming

- Lowercase words joined by hyphens, naming what the icon shows rather than where it's used: `trash`, not `delete-file`.
- Put the object first and the modifier after it: `chat-plus`, `lock-open`, `info-circle-filled`.
- Use `-filled` for the solid version of an outline icon.

## Renaming or removing an icon

Removing an export breaks people's imports, and `npm test` fails when one disappears. To rename:

1. Rename the files in every `icons/<size>/` folder and in `metadata/`.
2. Keep the old name working by adding it to the new metadata:

   ```json
   "aliases": [{ "name": "old-name", "deprecated": true, "reason": "Renamed to new-name." }]
   ```

   The framework packages then export `OldName` as the new icon, marked deprecated so editors show the reason.
3. Remove the alias only in a major version.

## Releasing

Every package is released together, at one shared version. There are two ways to do it.

### From your machine

Log in to npm (`npm login`) with an account in the `wonder-design` organisation, which owns the `@wonder-design` scope, then on `master`:

```sh
npm run release          # publish the current version: the first release, or finish one that stopped halfway
npm run release:patch    # redrawn icons and fixes
npm run release:minor    # new icons or options
npm run release:major    # removed or renamed icons without an alias
```

[`scripts/release.mjs`](scripts/release.mjs) checks git and your npm login, bumps every package, runs `npm run check` and asks before publishing. It then publishes each package not yet on npm at that version, commits the bump as `Release vX.Y.Z`, tags it and pushes. Add `-- --dry-run` to try it without publishing, committing or pushing anything.

### From CI

[`.github/workflows/release.yml`](.github/workflows/release.yml) publishes without anyone's npm login, through [trusted publishing](https://docs.npmjs.com/trusted-publishers), and npm attaches provenance to every release:

1. Changesets merged into `master` open or update a **Version Packages** pull request, which bumps every package to one shared version and writes the changelogs.
2. Merging that pull request publishes the new versions.

To set it up once, after the first release:

1. **Make the repository public.** npm only generates provenance for public repositories.
2. **Connect each package on npmjs.com** under *Settings → Trusted publishing → GitHub Actions*:
   - GitHub organisation `aquila-lab`, repository `wonder-icons`, workflow `release.yml`, environment `npm`;
   - allow `npm publish` (new connections only allow staged publishing by default);
   - the first publish through the connection must happen within 2 days, or it expires.
3. **Turn publishing on** by setting the repository variable `NPM_PUBLISH` to `true` (*Settings → Secrets and variables → Actions → Variables*).
4. Optionally, add required reviewers to the `npm` environment so every publish waits for a person.

## Code of conduct

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).
