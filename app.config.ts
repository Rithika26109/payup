import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'SplitSmart',
  slug: 'splitsmart',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icons/icon.png',
  userInterfaceStyle: 'automatic',
  splash: {
    image: './assets/icons/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#6366F1',
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.splitsmart.app',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/icons/android-icon-foreground.png',
      backgroundImage: './assets/icons/android-icon-background.png',
      monochromeImage: './assets/icons/android-icon-monochrome.png',
      backgroundColor: '#6366F1',
    },
    package: 'com.splitsmart.app',
  },
  web: {
    favicon: './assets/icons/favicon.png',
  },
  plugins: [
    'expo-secure-store',
    'expo-font',
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: 'ca-app-pub-xxxxxxxx~xxxxxxxx',
        iosAppId: 'ca-app-pub-xxxxxxxx~xxxxxxxx',
      },
    ],
  ],
});
