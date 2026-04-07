import Constants from 'expo-constants';

/**
 * Backend API Configuration
 *
 * The backend host IP is automatically detected from Expo's dev server.
 * No manual IP changes needed — it just works on physical devices,
 * emulators, and simulators.
 */

const BACKEND_PORT = 5000;

/**
 * Auto-detect the development machine's IP address.
 * Tries multiple known Expo Constants paths to find the dev server host.
 */
function getBackendHost(): string {
  // Try all known locations where Expo stores the debugger host
  const candidates: (string | undefined)[] = [
    Constants.expoConfig?.hostUri,
    (Constants as any).manifest?.debuggerHost,
    (Constants as any).manifest?.hostUri,
    Constants.manifest2?.extra?.expoGo?.debuggerHost,
    (Constants as any).expoGoConfig?.debuggerHost,
  ];

  for (const candidate of candidates) {
    if (candidate && typeof candidate === 'string') {
      const host = candidate.split(':')[0];
      if (host && host !== 'undefined') {
        console.log(`🌐 Backend host auto-detected: ${host} (from: ${candidate})`);
        return host;
      }
    }
  }

  // Fallback to localhost (works on iOS simulator / web)
  console.log('🌐 Backend host: using fallback localhost');
  return 'localhost';
}

const BACKEND_HOST = getBackendHost();

export const API_CONFIG = {
  baseUrl: `http://${BACKEND_HOST}:${BACKEND_PORT}`,
  timeout: 5000,
  endpoints: {
    health: '/health',
    transaction: '/transaction',
    history: '/history',
  },
};

// Log once at startup so we can verify the URL is correct
console.log(`🌐 API base URL: ${API_CONFIG.baseUrl}`);

/**
 * Check if the backend is reachable.
 * Returns true if healthy, false otherwise.
 */
export async function isBackendHealthy(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.health}`, {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}
