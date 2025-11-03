'use client';

import { useState } from 'react';
import { Bell, Calendar, Wrench, AlertTriangle, CheckCircle} from 'lucide-react';
import { useEquipmentNotifications } from '@/hooks/useEquipmentNotifications';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const NotificationsPopover = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { 
    notifications, 
    notificationCount, 
    highPriorityCount,
    showNotificationToast 
  } = useEquipmentNotifications();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'calibration':
        return <Calendar className="h-4 w-4 text-orange-500" />;
      case 'service':
        return <Wrench className="h-4 w-4 text-blue-500" />;
      case 'faulty':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    showNotificationToast(notification);
    setIsOpen(false);
  };

  const markAllAsRead = () => {
    // Implement mark as read logic if needed
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="icon"
        className="relative h-9 w-9"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell className="h-5 w-5" />
        {notificationCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {notificationCount > 9 ? '9+' : notificationCount}
          </Badge>
        )}
      </Button>

      {/* Popover */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Popover Content */}
          <div className="absolute right-0 top-12 z-50 w-80 bg-white rounded-lg shadow-lg border border-gray-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div>
                <h3 className="font-semibold text-gray-900">Notifications</h3>
                <p className="text-sm text-gray-500">
                  {notificationCount} unread notification{notificationCount !== 1 ? 's' : ''}
                </p>
              </div>
              {highPriorityCount > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {highPriorityCount} urgent
                </Badge>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mb-3" />
                  <p className="text-sm text-gray-600">All caught up!</p>
                  <p className="text-xs text-gray-500 mt-1">No pending notifications</p>
                </div>
              ) : (
                <div className="p-2 space-y-2">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        "flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50",
                        getPriorityColor(notification.priority)
                      )}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-medium text-gray-900">
                            {notification.title}
                          </h4>
                          <Badge 
                            variant="secondary" 
                            className={cn(
                              "text-xs capitalize",
                              notification.priority === 'high' && 'bg-red-500 text-white',
                              notification.priority === 'medium' && 'bg-orange-500 text-white',
                              notification.priority === 'low' && 'bg-blue-500 text-white'
                            )}
                          >
                            {notification.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {notification.description}
                        </p>
                        {notification.dueDate && (
                          <p className="text-xs text-gray-500 mt-2">
                            Due: {notification.dueDate.toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-gray-200">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-sm"
                  onClick={markAllAsRead}
                >
                  Mark all as read
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};