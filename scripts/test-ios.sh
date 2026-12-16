#!/usr/bin/env bash
# Runs ios/Tests through the example app's Pods project. Run `pod install` in example/ios first.
set -euo pipefail

cd "$(dirname "$0")/../example/ios"

# An iOS 26 simulator: CocoaPods' test host app lacks the scene lifecycle and crashes on launch on iOS 27.
simulator="${IOS_SIMULATOR_ID:-$(xcrun simctl list devices available --json | node -e '
  const { devices } = JSON.parse(require("fs").readFileSync(0));
  const runtime = Object.keys(devices).filter((name) => /iOS-26-/.test(name)).sort().reverse()
    .find((name) => devices[name].some((d) => d.name.startsWith("iPhone")));
  if (runtime) console.log(devices[runtime].find((d) => d.name.startsWith("iPhone")).udid);
')}"
[[ -n "$simulator" ]] || { echo "No iOS 26 iPhone simulator found. Set IOS_SIMULATOR_ID." >&2; exit 1; }

xcodebuild test \
  -workspace KustomInappSdkExample.xcworkspace \
  -scheme react-native-kustom-inapp-sdk-Unit-RNKustomMobileSDKTests \
  -destination "id=$simulator"
