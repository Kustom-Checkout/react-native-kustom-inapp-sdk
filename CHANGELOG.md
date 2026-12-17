# Changelog

Changes that affect apps using `react-native-kustom-inapp-sdk`.

## Unreleased

### Fixed

- **Android: errors now reach `onError`.** Until now, `onError` was never called on Android.
  Errors were sent to `onEvent` instead, as `{ action: undefined, params: {} }`, without the
  error's `name`, `message` or `isFatal`, and with a `Failed to parse productEvent.params`
  message in the console. Android now behaves like iOS.

  **Check your integration:**
  - If you have an `onError` handler, it now runs on Android too. Check `isFatal` before
    treating an error as the end of the checkout.
  - If you detected Android errors as an `onEvent` call without an `action`, that call no
    longer happens. Use `onError`.
