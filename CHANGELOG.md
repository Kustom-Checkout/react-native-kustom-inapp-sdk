# Changelog

Changes that affect apps using `react-native-kustom-inapp-sdk`.

## Unreleased

### Changed

- **The SDK no longer writes debug messages to your app's logs.** A `suspend` or `resume` call
  made before the checkout view is ready is now logged with `console.warn`.

## 1.1.2 - 2026-12-17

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

- **Android: the checkout could be empty in apps built with R8 optimization.** In release builds
  that use `proguard-android-optimize.txt`, `KustomCheckoutView` could stay at height 0, so the
  checkout was missing although it loaded and `onEvent` received `load`. There was no error. This
  affected every version since 1.0.0. Nothing to change in your app.

- **Android: Swish no longer covers your app's header in full-screen checkouts.** The checkout's
  web view now fills the space you give `KustomCheckoutView`, as on iOS. Before, it took the
  height of the whole checkout, so the checkout opened Swish in fullscreen, over your header,
  even when there was room to open it in place. Checkouts inside a scroll view still open Swish
  in fullscreen. Nothing to change in your app.

- **Android: closed checkouts are now released from memory.** Until now, every checkout that had
  been closed stayed in memory, including its web view, so an app that opened the checkout many
  times used more and more memory. Nothing to change in your app.
