import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Android-приложение NailArtistry.
 * Приложение открывает живой сайт nailartistry.uz — любая перезаливка сайта сразу видна в приложении,
 * новую версию приложения выпускать не нужно. Без интернета показывается app-shell/offline.html.
 */
const config: CapacitorConfig = {
  appId: 'uz.nailartistry.app',
  appName: 'NailArtistry',
  webDir: 'app-shell',
  server: {
    url: 'https://nailartistry.uz',
    errorPath: 'offline.html',
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FAF8F5',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 4000,
      launchAutoHide: true,
      backgroundColor: '#FAF8F5',
      showSpinner: false,
    },
    SystemBars: {
      // Отступы под строкой состояния делает само приложение (MainActivity)
      insetsHandling: 'disable',
    },
  },
};

export default config;
