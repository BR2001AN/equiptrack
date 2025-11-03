import { useMemo, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useEquipmentInventory } from './useEquipmentInventory';
import { Equipment } from '@/types/equipment';
import { useServiceWorker } from './useServiceWorker';

export const useEquipmentNotifications = () => {
  const { equipment } = useEquipmentInventory();
  const { showPushNotification, requestNotificationPermission, triggerNotificationCheck } = useServiceWorker();

  const notifications = useMemo(() => {
    const now = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(now.getDate() + 30);
    
    const notificationsList: Array<{
      id: string;
      type: 'calibration' | 'service' | 'faulty';
      title: string;
      description: string;
      equipment: Equipment;
      dueDate?: Date;
      priority: 'high' | 'medium' | 'low';
    }> = [];

    // Check for calibration due dates
    equipment.forEach((item) => {
      if (item.nextCalibrationDate) {
        const dueDate = new Date(item.nextCalibrationDate);
        const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDue <= 0) {
          notificationsList.push({
            id: `calibration-overdue-${item.id}`,
            type: 'calibration',
            title: 'Calibration Overdue',
            description: `${item.equipmentName} calibration was due on ${dueDate.toLocaleDateString()}`,
            equipment: item,
            dueDate,
            priority: 'high'
          });
        } else if (daysUntilDue <= 30) {
          notificationsList.push({
            id: `calibration-due-${item.id}`,
            type: 'calibration',
            title: 'Calibration Due Soon',
            description: `${item.equipmentName} calibration due in ${daysUntilDue} days`,
            equipment: item,
            dueDate,
            priority: daysUntilDue <= 7 ? 'high' : 'medium'
          });
        }
      }

      // Check for service due dates
      if (item.nextServiceDate) {
        const dueDate = new Date(item.nextServiceDate);
        const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDue <= 0) {
          notificationsList.push({
            id: `service-overdue-${item.id}`,
            type: 'service',
            title: 'Service Overdue',
            description: `${item.equipmentName} service was due on ${dueDate.toLocaleDateString()}`,
            equipment: item,
            dueDate,
            priority: 'high'
          });
        } else if (daysUntilDue <= 30) {
          notificationsList.push({
            id: `service-due-${item.id}`,
            type: 'service',
            title: 'Service Due Soon',
            description: `${item.equipmentName} service due in ${daysUntilDue} days`,
            equipment: item,
            dueDate,
            priority: daysUntilDue <= 7 ? 'high' : 'medium'
          });
        }
      }

      // Check for faulty equipment
      if (item.status === 'faulty') {
        notificationsList.push({
          id: `faulty-${item.id}`,
          type: 'faulty',
          title: 'Equipment Faulty',
          description: `${item.equipmentName} is currently faulty and requires attention`,
          equipment: item,
          priority: 'high'
        });
      }
    });

    // Sort by priority and due date
    return notificationsList.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      if (a.dueDate && b.dueDate) {
        return a.dueDate.getTime() - b.dueDate.getTime();
      }
      return 0;
    });
  }, [equipment]);

  // New function to send high priority notifications to service worker
  const sendPushNotifications = useCallback(async () => {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) {
      console.log('Notification permission not granted');
      return;
    }

    const highPriorityNotifications = notifications.filter(n => n.priority === 'high');
    
    for (const notification of highPriorityNotifications) {
      showPushNotification({
        title: notification.title,
        body: notification.description
      });
    }
  }, [notifications, showPushNotification, requestNotificationPermission]);

  // Auto-send push notifications when high priority items are detected
  useEffect(() => {
    const highPriorityCount = notifications.filter(n => n.priority === 'high').length;
    if (highPriorityCount > 0) {
      sendPushNotifications();
    }
  }, [notifications, sendPushNotifications]);

  const showNotificationToast = (notification: typeof notifications[0]) => {
    const getToastType = () => {
      switch (notification.priority) {
        case 'high': return 'error';
        case 'medium': return 'warning';
        case 'low': return 'info';
        default: return 'info';
      }
    };

    toast[getToastType()](notification.title, {
      description: notification.description,
      duration: notification.priority === 'high' ? 10000 : 5000,
      action: {
        label: 'View',
        onClick: () => {
          // You can navigate to equipment detail or trigger modal
          console.log('Navigate to equipment:', notification.equipment.id);
        }
      }
    });
  };

  const showAllNotifications = () => {
    notifications.forEach(notification => {
      showNotificationToast(notification);
    });
  };

  const getNotificationCount = () => {
    return notifications.length;
  };

  const getPriorityCount = (priority: 'high' | 'medium' | 'low') => {
    return notifications.filter(n => n.priority === priority).length;
  };

  return {
    notifications,
    notificationCount: getNotificationCount(),
    highPriorityCount: getPriorityCount('high'),
    mediumPriorityCount: getPriorityCount('medium'),
    lowPriorityCount: getPriorityCount('low'),
    showNotificationToast,
    showAllNotifications,
    sendPushNotifications,
    triggerServiceWorkerCheck: triggerNotificationCheck,
  };
};