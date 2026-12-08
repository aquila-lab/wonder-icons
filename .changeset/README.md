# Changesets

Every pull request that changes what the packages ship (an icon added, redrawn or renamed, a component or API change) adds a changeset:

```sh
npx changeset
```

Pick the bump (patch: redrawn icon or fix; minor: new icon or option; major: removed or renamed icon without an alias) and write one line for the changelog. Every package always shares one version.

Merging to `master` opens or updates a "Version Packages" pull request; merging that one publishes to npm.
