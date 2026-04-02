# Release Instructions

## Prerequisites

- All changes committed and pushed to `main`
- `npm run build` succeeds locally
- Plugin tested in Obsidian

## Creating a Release

1. Update the version in both files:
   - `manifest.json` — `"version": "X.Y.Z"`
   - `package.json` — `"version": "X.Y.Z"`

2. If the minimum Obsidian version changed, update `versions.json`:
   ```json
   {
     "X.Y.Z": "1.5.0"
   }
   ```

3. Commit the version bump:
   ```bash
   git add manifest.json package.json versions.json
   git commit -m "Bump version to X.Y.Z"
   git push
   ```

4. Tag and push:
   ```bash
   git tag X.Y.Z
   git push --tags
   ```

5. The GitHub Actions workflow (`.github/workflows/release.yml`) will automatically:
   - Build on 4 platforms (macOS arm64, macOS x64, Linux x64, Windows x64)
   - Rebuild node-pty for Electron 34
   - Package platform-specific archives
   - Create a GitHub release at `github.com/sampsonc/obshell/releases/tag/X.Y.Z`

6. Verify the release at https://github.com/sampsonc/obshell/releases

## Release Artifacts

Each release produces 4 archives:

| Archive | Platform |
|---------|----------|
| `obshell-macOS-arm64.tar.gz` | Apple Silicon Macs |
| `obshell-macOS-x64.tar.gz` | Intel Macs |
| `obshell-Linux-x64.tar.gz` | Linux x86_64 |
| `obshell-Windows-x64.tar.gz` | Windows x86_64 |

Each archive contains:
- `main.js` — Bundled plugin code
- `manifest.json` — Plugin metadata
- `styles.css` — Terminal styles
- `node_modules/node-pty/` — Electron-rebuilt native terminal module
- `node_modules/node-addon-api/` — Native module dependency

## Fixing a Failed Release

If the CI build fails:

1. Fix the issue and push to `main`
2. Delete the tag locally and remotely:
   ```bash
   git tag -d X.Y.Z
   git push origin :refs/tags/X.Y.Z
   ```
3. Retag and push:
   ```bash
   git tag X.Y.Z
   git push --tags
   ```

## Updating Electron Version

When Obsidian updates its Electron version:

1. Find the new Electron version by checking the Chrome version in Obsidian's Electron framework binary
2. Update the rebuild command in:
   - `package.json` — `postinstall` script
   - `.github/workflows/release.yml` — `@electron/rebuild -v` flag
3. Run `npm install` locally to rebuild node-pty
4. Test in Obsidian, then release as above
