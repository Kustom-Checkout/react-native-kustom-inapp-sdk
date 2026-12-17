# Releasing

Manual. CI lints, tests and builds — it does not publish.

## Setup (once)

Publishing needs a **Granular Access Token with "Bypass 2FA" enabled**, from the
**`kustom-app`** account (the only maintainer on the package).

1. npmjs.com → `kustom-app` → Access Tokens → **Generate New** → **Granular**
2. Package `react-native-kustom-inapp-sdk`, **Read and write**, tick **Bypass 2FA**, set an expiry
3. `npm config set "//registry.npmjs.org/:_authToken=npm_xxxx"`
4. Verify: `npm whoami --registry https://registry.npmjs.org/` → `kustom-app`

What does **not** work: `npm login` (web auth issues a token that 403s on publish),
`npm publish --otp=...` (granular tokens don't accept OTP headers), any interactive prompt
in a non-TTY shell.

## Release

```shell
git checkout main && git pull                       # must be clean
npm view react-native-kustom-inapp-sdk version      # what's ACTUALLY live
```

In `CHANGELOG.md`, rename `Unreleased` to the new version and date. Paste that entry at the top
of the GitHub release notes too, since `--generate-notes` only lists PR titles.

Bump, then merge via PR:

```shell
npm version <x.y.z> --no-git-tag-version
yarn fetch:ios-sdk && (cd example/ios && pod install)   # updates the version in Podfile.lock
```

The tarball is built by the **Release package** workflow, not on your machine. It runs on
every push to a `release/**` branch. After the merge, run it on `main` and download what it built:

```shell
gh workflow run release-package.yml --ref main
gh run list --workflow release-package.yml --branch main --limit 1   # note the run id
gh run watch <run-id>
gh run download <run-id> --name npm-package --dir /tmp/rc
```

Check it (below), then publish that file. Publishing a tarball runs no build scripts, so
what you publish is what CI built:

```shell
npm publish /tmp/rc/react-native-kustom-inapp-sdk-<x.y.z>.tgz
git tag v<x.y.z> <commit-the-run-built> && git push origin v<x.y.z>   # AFTER publish
gh release create v<x.y.z> --generate-notes
```

Publish is async — `npm view` can lag a few minutes behind a successful publish.

## Check the tarball first

Packaging changes break consumers even when `src/` is untouched. Do this before choosing
the version number.

```shell
cd /tmp/rc && npm pack react-native-kustom-inapp-sdk@latest   # next to the downloaded tarball
for f in *.tgz; do tar -tzf "$f" | sed 's|^package/||' | sort > "$f.txt"; done
diff *.tgz.txt
```

Any removed file, or a changed `main` / `types` / `exports`, is a break for someone —
bump accordingly. This is how the dropped CommonJS build in 1.0.5 was found.

## Native SDK pins

Two files, pinned independently, they drift:

| Platform | File | Pin |
| --- | --- | --- |
| iOS | `package.json` | `kustomIosSdk` (`version` and `sha256`) |
| Android | `android/build.gradle` | `com.kustom.mobile.sdk:kustom-mobile-sdk` |

The podspec's own version comes from `package.json` — nothing to bump there.

### The bundled iOS SDK

CocoaPods trunk is read-only, so KustomMobileSDK ships inside the npm package instead of
being a pod dependency. `prepack` downloads it from the CDN and verifies the checksum.
Take both values from
[kustom-mobile-sdk-spm](https://github.com/Kustom-Checkout/kustom-mobile-sdk-spm)'s
`Package.swift` at the release tag, and check that its Klarna version still matches the
`KlarnaMobileSDK` dependency in the podspec.

For a local iOS build, run `yarn fetch:ios-sdk` before `pod install`.

Move to pulling the SDK through Swift Package Manager when either:

- the package can require React Native 0.89 or newer (a new major version), or
- the SDK needs a KlarnaMobileSDK version that is not on CocoaPods trunk (2.18 and later).

## Gotchas

- **The version in `package.json` is not proof it shipped.** 1.0.5 was bumped and tagged in
  June, published in September. Trust `npm view`, not the tag list.
- **Tag after publishing, at the published commit.** The podspec pins
  `:tag => "v#{s.version}"`, so a drifting tag means CocoaPods and npm serve different sources.
- **`npm whoami` without `--registry` answers for Artifactory** and tells you nothing about npmjs.
- **`command not found: eslint`** → stale install, run `yarn install --immutable`.
- **`yarn npm publish`** authenticates from Yarn's own config, not `~/.npmrc`. Use `npm publish`.
