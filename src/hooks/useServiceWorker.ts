// app/hooks/useServiceWorker.ts
'use client';

import { useEffect, useState, useCallback } from 'react';

export interface PushNotification {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  tag?: string;
  data?: Record<string, unknown>;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
}

export const useServiceWorker = () => {
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isServiceWorkerActive, setIsServiceWorkerActive] = useState(false);

  useEffect(() => {
    const checkSupport = () => {
      const supported = 'serviceWorker' in navigator;
      setIsSupported(supported);
      return supported;
    };

    if (checkSupport()) {
      navigator.serviceWorker.ready.then(registration => {
        setSwRegistration(registration);
        setIsServiceWorkerActive(!!registration.active);
      });

      // Also check if there's an active controller
      if (navigator.serviceWorker.controller) {
        setIsServiceWorkerActive(true);
      }

      // Listen for controller change
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        setIsServiceWorkerActive(!!navigator.serviceWorker.controller);
      });
    }
  }, []);

  const triggerNotificationCheck = useCallback(() => {
    if (swRegistration?.active) {
      swRegistration.active.postMessage({
        type: 'TRIGGER_NOTIFICATION_CHECK'
      });
    } else if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'TRIGGER_NOTIFICATION_CHECK'
      });
    }
  }, [swRegistration]);

  const showPushNotification = useCallback((notification: PushNotification) => {
    const message = {
      type: 'SHOW_PUSH_NOTIFICATION',
      payload: notification
    };

    if (swRegistration?.active) {
      swRegistration.active.postMessage(message);
    } else if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage(message);
    }
  }, [swRegistration]);

  const requestBackgroundSync = useCallback(() => {
    if (swRegistration?.active) {
      swRegistration.active.postMessage({
        type: 'REQUEST_BACKGROUND_SYNC'
      });
    }
  }, [swRegistration]);

  const requestNotificationPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }, []);

  return {
    swRegistration,
    triggerNotificationCheck,
    showPushNotification,
    requestBackgroundSync,
    requestNotificationPermission,
    isSupported,
    isServiceWorkerActive
  };
};