# Kustom Mobile SDK React Native

[![NPM][npm-badge]][npm-url]
[![React Native][dependency-badge]][dependency-url]
[![Platform][platform-badge]][platform-url]
[![License][license-badge]][license-url]
![status: beta](https://img.shields.io/badge/status-beta-orange)


This library wraps Kustom Mobile SDK and exposes its functionality to integrate with Kustom Checkout as a React Native component.
 

This repository also includes a test application that you can use to see how it works.

## Requirements
* iOS 10 or later.
* Android 4.4 or later.


## Getting started

### Add Dependency

#### NPM

```shell
npm install react-native-kustom-inapp-sdk --save
```

#### Yarn

```shell
yarn add react-native-kustom-inapp-sdk
```

### Warning regarding Android integration

Both the iOS and Android integrations depend on the native SDK.

We've experienced issues with React Native 59 and above where 3rd party Gradle repositories won't
be recognized in the Android project's `build.gradle`. To address this, you'll need to add a
reference to the repository in your own app's `build.gradle`.

You can do it by adding the lines between the comments below:

```groovy
allprojects {
    repositories {
        ...
        // Add the lines below
        maven {
            url 'https://x.kustomcdn.co/mobile-sdk/android/'
        }
    }
}
```

## Changelog

See [CHANGELOG.md](https://github.com/Kustom-Checkout/react-native-kustom-inapp-sdk/blob/main/CHANGELOG.md) for what changed in each version.

## Releasing

Maintainers: publishing to npm is manual. [RELEASING.md](RELEASING.md) has the commands, the npm
token setup and the known pitfalls.

1. Branch `release/<x.y.z>` from an up-to-date `main`.
2. In `CHANGELOG.md`, rename `Unreleased` to the version and date.
3. Run `npm version <x.y.z> --no-git-tag-version`, then `yarn fetch:ios-sdk` and `pod install` in `example/ios`.
4. Commit as `chore: release <x.y.z>`, open a pull request and merge it.
5. Run the **Release package** workflow on `main` and download the tarball.
6. Compare the tarball with the latest one on npm.
7. `npm publish` the downloaded tarball.
8. Tag `v<x.y.z>` on the commit the workflow built, push the tag and create the GitHub release.

## License

This project is licensed under
[Apache License, Version 2.0](https://github.com/Kustom-Checkout/react-native-kustom-inapp-sdk/blob/master/LICENSE).

The KustomMobileSDK framework in `ios/Frameworks/` is proprietary to Kustom and is not covered by the Apache License.

<!-- Markdown images & links -->
[npm-badge]: https://img.shields.io/npm/v/react-native-kustom-inapp-sdk?style=flat-square
[npm-url]: https://www.npmjs.com/package/react-native-kustom-inapp-sdk
[dependency-badge]: https://img.shields.io/npm/dependency-version/react-native-kustom-inapp-sdk/peer/react-native?style=flat-square
[dependency-url]: https://www.npmjs.com/package/react-native-kustom-inapp-sdk?activeTab=dependencies
[platform-badge]: https://img.shields.io/badge/platform-React%20Native-lightgrey?style=flat-square
[platform-url]: https://reactnative.dev
[license-badge]: https://img.shields.io/github/license/Kustom-Checkout/react-native-kustom-inapp-sdk?style=flat-square
[license-url]: https://github.com/Kustom-Checkout/react-native-kustom-inapp-sdk/blob/main/LICENSE
[beta-url]: https://img.shields.io/badge/status-beta-orange