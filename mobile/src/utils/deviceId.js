import { Platform } from 'react-native';
import * as Application from 'expo-application';

// Generate a stable device ID (best-effort). For iOS simulator/Android emulator, this may change.
export async function getDeviceId() {
  try {
    // On Android, Application.androidId is stable per device
    if (Platform.OS === 'android') {
      return Application.androidId || 'android-sim-device';
    }
    // On iOS, use installationId as fallback (Expo-managed)
    const installId = await Application.getInstallationTimeAsync();
    return String(installId?.getTime?.() || Date.now());
  } catch {
    return 'unknown-device';
  }
}
