# React Native on Tizen, with Expo

The app is TypeScript on React Native, built by the alpha package `@kromatv/react-native-tizen`. The user wants TypeScript, and this runs it natively, without a browser. Expo stays because `expo-video` is the package's only video player.

## Considered Options

- **Flutter**: also native on Tizen, but not TypeScript.
- **A `react-native-web` app on Samsung's AVPlay**: the fallback if native playback fails, reusing the same TypeScript.
