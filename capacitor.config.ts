import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.biketycoon.app',
  appName: 'Bike Company Tycoon',
  webDir: 'out',
  backgroundColor: '#0f1419',
  android: {
    allowMixedContent: false,
    backgroundColor: '#0f1419',
  },
  server: {
    androidScheme: 'https',
  },
}

export default config
