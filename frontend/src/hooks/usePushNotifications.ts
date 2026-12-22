import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

// Push needs a service worker, the Push API and the Notification API.
// iPhones have these only inside the installed app (iOS 16.4+), not in Safari.
const isSupported = () =>
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

const currentPermission = (): NotificationPermission =>
  isSupported() ? Notification.permission : 'default';

const getRegistration = async () => {
  // Registered at startup (lib/pwa.ts); register() returns that same one.
  await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  return navigator.serviceWorker.ready;
};

const sameKey = (subscription: PushSubscription, key: Uint8Array) => {
  const current = subscription.options?.applicationServerKey;
  if (!current) return false;
  const bytes = new Uint8Array(current);
  return bytes.length === key.length && bytes.every((byte, i) => byte === key[i]);
};

const saveSubscription = (subscription: PushSubscription) =>
  api.post('/notifications/push/subscribe', {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: arrayBufferToBase64(subscription.getKey('p256dh')!),
      auth: arrayBufferToBase64(subscription.getKey('auth')!),
    },
    deviceInfo: {
      userAgent: navigator.userAgent,
      browser: getBrowserName(),
      os: getOSName(),
    },
  });

export const usePushNotifications = () => {
  const { accessToken } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission>(currentPermission);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);

  const requestPermission = useCallback(async () => {
    if (!isSupported()) return false;
    const result = await Notification.requestPermission();
    setPermission(result);
    return result === 'granted';
  }, []);

  /**
   * Asks for permission if needed, subscribes this device and saves the
   * subscription on the server. Safe to call again: an existing subscription
   * is reused and re-saved, so the server always has it.
   */
  const subscribe = useCallback(async () => {
    if (!accessToken || !isSupported()) return false;

    try {
      if (!(await requestPermission())) return false;

      const { data } = await api.get('/notifications/push/vapid-public-key');
      if (!data.publicKey) throw new Error('Push is not configured on the server');
      const applicationServerKey = urlBase64ToUint8Array(data.publicKey);

      const registration = await getRegistration();
      let pushSubscription = await registration.pushManager.getSubscription();

      // A subscription made with an older server key can't receive pushes.
      if (pushSubscription && !sameKey(pushSubscription, applicationServerKey)) {
        await pushSubscription.unsubscribe();
        pushSubscription = null;
      }

      if (!pushSubscription) {
        pushSubscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        });
      }

      await saveSubscription(pushSubscription);
      setSubscription(pushSubscription);
      return true;
    } catch (error) {
      console.error('Error enabling push notifications:', error);
      return false;
    }
  }, [accessToken, requestPermission]);

  const unsubscribe = useCallback(async () => {
    if (!subscription) return;

    try {
      await api.post('/notifications/push/unsubscribe', { endpoint: subscription.endpoint });
      await subscription.unsubscribe();
      setSubscription(null);
    } catch (error) {
      console.error('Error unsubscribing:', error);
    }
  }, [subscription]);

  /** Asks the server to push a test to this user's devices in a few seconds. */
  const sendTest = useCallback(async () => {
    const { data } = await api.post('/notifications/push/test');
    return data as { delaySeconds: number };
  }, []);

  useEffect(() => {
    if (!isSupported()) return;

    setPermission(Notification.permission);
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then(setSubscription)
      .catch(() => setSubscription(null));
  }, []);

  return {
    isSupported,
    permission,
    subscription,
    requestPermission,
    subscribe,
    unsubscribe,
    sendTest,
  };
};

// Helper functions
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function getBrowserName() {
  const userAgent = navigator.userAgent;
  if (userAgent.includes('Edg')) return 'Edge';
  if (userAgent.includes('SamsungBrowser')) return 'Samsung Internet';
  if (userAgent.includes('Chrome') || userAgent.includes('CriOS')) return 'Chrome';
  if (userAgent.includes('Firefox') || userAgent.includes('FxiOS')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  return 'Unknown';
}

function getOSName() {
  const userAgent = navigator.userAgent;
  // Order matters: Android reports "Linux" and iPhones report "Mac OS X".
  if (userAgent.includes('Android')) return 'Android';
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'iOS';
  if (userAgent.includes('Win')) return 'Windows';
  if (userAgent.includes('Mac')) return 'macOS';
  if (userAgent.includes('Linux')) return 'Linux';
  return 'Unknown';
}
