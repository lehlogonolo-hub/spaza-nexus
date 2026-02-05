import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

export const notificationService = {
  // Request permissions
  async requestPermissions() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        throw new Error('Permission not granted for notifications');
      }
      
      return finalStatus === 'granted';
    } else {
      console.log('Must use physical device for notifications');
      return false;
    }
  },
  
  // Get push notification token
  async getPushToken() {
    try {
      if (!Device.isDevice) {
        console.log('Must use physical device for push notifications');
        return null;
      }
      
      const projectId = Constants.expoConfig?.extra?.eas?.projectId || Constants.easConfig?.projectId;
      if (!projectId) {
        console.warn('Project ID not found');
        return null;
      }
      
      const token = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      
      return token.data;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  },
  
  // Schedule local notification
  async scheduleLocalNotification(title, body, data = {}, trigger = null) {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: trigger || { seconds: 1 },
      });
      
      return identifier;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      throw error;
    }
  },
  
  // Cancel scheduled notification
  async cancelScheduledNotification(identifier) {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      return true;
    } catch (error) {
      console.error('Error canceling notification:', error);
      throw error;
    }
  },
  
  // Cancel all scheduled notifications
  async cancelAllScheduledNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return true;
    } catch (error) {
      console.error('Error canceling all notifications:', error);
      throw error;
    }
  },
  
  // Send order status notification
  async sendOrderStatusNotification(order, status) {
    try {
      let title = '';
      let body = '';
      
      switch (status) {
        case 'pending':
          title = 'Order Placed!';
          body = `Your order #${order.orderNumber} has been received and is being processed.`;
          break;
        case 'picking':
          title = 'Order Being Prepared';
          body = `Your items are being collected from the shops. Order #${order.orderNumber}`;
          break;
        case 'en route':
          title = 'Order On The Way!';
          body = `Your courier is on the way with order #${order.orderNumber}. Estimated delivery: 15-30 minutes.`;
          break;
        case 'delivered':
          title = 'Order Delivered!';
          body = `Your order #${order.orderNumber} has been delivered. Thank you for shopping with us!`;
          break;
        case 'cancelled':
          title = 'Order Cancelled';
          body = `Your order #${order.orderNumber} has been cancelled. ${order.cancellationReason || ''}`;
          break;
        default:
          title = 'Order Update';
          body = `Update for your order #${order.orderNumber}`;
      }
      
      await this.scheduleLocalNotification(title, body, {
        type: 'order_update',
        orderId: order.id,
        status,
      });
      
      return true;
    } catch (error) {
      console.error('Error sending order notification:', error);
      throw error;
    }
  },
  
  // Send low stock notification
  async sendLowStockNotification(product, currentStock) {
    try {
      const title = 'Low Stock Alert';
      const body = `${product.name} is running low (${currentStock} units left). Consider restocking soon.`;
      
      await this.scheduleLocalNotification(title, body, {
        type: 'low_stock',
        productId: product.id,
        currentStock,
      });
      
      return true;
    } catch (error) {
      console.error('Error sending low stock notification:', error);
      throw error;
    }
  },
  
  // Send delivery request notification
  async sendDeliveryRequestNotification(order) {
    try {
      const title = 'New Delivery Request';
      const body = `New delivery request from ${order.shopName}. Pickup required soon.`;
      
      await this.scheduleLocalNotification(title, body, {
        type: 'delivery_request',
        orderId: order.id,
        shopId: order.shopId,
      });
      
      return true;
    } catch (error) {
      console.error('Error sending delivery request notification:', error);
      throw error;
    }
  },
  
  // Send community update notification
  async sendCommunityNotification(notice) {
    try {
      const title = 'Community Update';
      const body = `${notice.title}: ${notice.content.substring(0, 50)}...`;
      
      await this.scheduleLocalNotification(title, body, {
        type: 'community_update',
        noticeId: notice.id,
      });
      
      return true;
    } catch (error) {
      console.error('Error sending community notification:', error);
      throw error;
    }
  },
  
  // Set up notification handler
  setupNotificationHandler(navigation) {
    // Handle notifications received while app is foregrounded
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
    
    // Handle notification response
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      
      if (data.type === 'order_update' && data.orderId) {
        // Navigate to order details
        navigation.navigate('Orders', {
          screen: 'OrderDetail',
          params: { orderId: data.orderId },
        });
      } else if (data.type === 'low_stock' && data.productId) {
        // Navigate to product or inventory
        navigation.navigate('Inventory');
      } else if (data.type === 'community_update' && data.noticeId) {
        // Navigate to community hub
        navigation.navigate('Hub');
      }
    });
    
    // Handle notifications received in foreground
    const receivedListener = Notifications.addNotificationReceivedListener(notification => {
      // Handle foreground notification if needed
      console.log('Notification received:', notification);
    });
    
    // Return cleanup function
    return () => {
      Notifications.removeNotificationSubscription(responseListener);
      Notifications.removeNotificationSubscription(receivedListener);
    };
  },
  
  // Get pending notifications
  async getPendingNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting pending notifications:', error);
      throw error;
    }
  },
  
  // Clear all delivered notifications
  async clearDeliveredNotifications() {
    try {
      await Notifications.dismissAllNotificationsAsync();
      return true;
    } catch (error) {
      console.error('Error clearing delivered notifications:', error);
      throw error;
    }
  },
  
  // Set badge count
  async setBadgeCount(count) {
    try {
      await Notifications.setBadgeCountAsync(count);
      return true;
    } catch (error) {
      console.error('Error setting badge count:', error);
      throw error;
    }
  },
  
  // Play notification sound
  async playNotificationSound() {
    try {
      // You can use expo-av or other audio libraries for custom sounds
      // This is a simplified version
      return true;
    } catch (error) {
      console.error('Error playing notification sound:', error);
      throw error;
    }
  },
  
  // Vibrate device
  async vibrate(duration = 400) {
    try {
      if (Platform.OS === 'android') {
        // Use expo-haptics or react-native-vibration
        // This is a placeholder
        return true;
      }
      return true;
    } catch (error) {
      console.error('Error vibrating device:', error);
      throw error;
    }
  },
};