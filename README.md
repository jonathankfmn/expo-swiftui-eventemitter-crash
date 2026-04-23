# SwiftUIVirtualViewObjC _eventEmitter null guard crash repro

Minimal reproduction for a SIGSEGV crash in `SwiftUIVirtualViewObjC.mm` when a SwiftUI view (e.g. `TextField` from `@expo/ui/swift-ui`) dispatches an event after the React Native view hierarchy has been torn down.

## The Bug

`SwiftUIVirtualViewObjC.mm`'s `dispatchEvent:payload:` method dereferences `_eventEmitter` without checking for null. The same null guard was already added to `ExpoFabricViewObjC.mm` in PR #42628 / #42634 (`expo-modules-core` 55.0.6), but was not applied to `SwiftUIVirtualViewObjC.mm`.

## Steps to Reproduce

1. `npm install`
2. `npx expo run:ios` (requires a dev client — SwiftUI views don't work in Expo Go)
3. Tap **"Open Form"**
4. Tap into the TextField and start typing
5. While typing, quickly tap the back button
6. Repeat several times — the crash is intermittent and more likely after extended use

The crash occurs because the SwiftUI `TextField` fires `onChangeText` after the React Native view is deallocated, at which point `_eventEmitter` is null (reset in `prepareForRecycle`) → SIGSEGV.

## Environment

- expo: ~54.0.33
- @expo/ui: ~0.2.0-beta.9
- expo-modules-core: (bundled with expo)
- React Native: 0.81.5
- iOS 26+

## Crash Stack

```
Exception Type:  EXC_BAD_ACCESS (SIGSEGV)
Exception Subtype: KERN_INVALID_ADDRESS at 0x0000000000000030

Thread 0 Crashed:
0   React       std::weak_ptr<facebook::react::EventDispatcher const>::lock() const + 0
1   React       facebook::react::EventEmitter::dispatchEvent(...) + 72 (EventEmitter.cpp:92)
2   React       facebook::react::EventEmitter::dispatchEvent(...) + 96
3   App         expo::ExpoViewEventEmitter::dispatch(...) + 52 (ExpoViewEventEmitter.cpp:12)
4   App         -[SwiftUIVirtualViewObjC dispatchEvent:payload:] + 308 (SwiftUIVirtualViewObjC.mm:332)
5   App         closure #1 in closure #1 in ExpoSwiftUI.ViewDefinition.createView(appContext:) + 132
...
10  App         TextFieldView.body.getter + 256 (TextFieldView.swift:203)
```

## Expected Fix

Add the same null guard from `ExpoFabricViewObjC.mm` to `SwiftUIVirtualViewObjC.mm`:

```diff
 - (void)dispatchEvent:(nonnull NSString *)eventName payload:(nullable id)payload
 {
+  if (!_eventEmitter) {
+    return;
+  }
   const auto &eventEmitter = static_cast<const expo::ExpoViewEventEmitter &>(*_eventEmitter);
```
