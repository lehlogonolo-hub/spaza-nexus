import { firestore, COLLECTIONS } from '../config/firebase';
import { ORDER_STATUS } from '../config/constants';

export const orderService = {
  // Get orders with filters
  async getOrders(filters = {}) {
    try {
      let query = firestore().collection(COLLECTIONS.ORDERS);
      
      // Apply filters based on user role
      if (filters.userId) {
        if (filters.role === 'customer') {
          query = query.where('customerId', '==', filters.userId);
        } else if (filters.role === 'shop_owner') {
          query = query.where('shopIds', 'array-contains', filters.userId);
        } else if (filters.role === 'courier') {
          query = query.where('courierId', '==', filters.userId);
        }
      }
      
      if (filters.status) {
        query = query.where('status', '==', filters.status);
      }
      
      if (filters.startDate) {
        query = query.where('createdAt', '>=', filters.startDate);
      }
      
      if (filters.endDate) {
        query = query.where('createdAt', '<=', filters.endDate);
      }
      
      // Order by creation time (newest first)
      query = query.orderBy('createdAt', 'desc');
      
      // Apply pagination
      const limit = filters.limit || 20;
      query = query.limit(limit);
      
      const snapshot = await query.get();
      const orders = [];
      let stats = {
        total: 0,
        pending: 0,
        completed: 0,
        cancelled: 0,
        revenue: 0,
      };
      
      snapshot.forEach((doc) => {
        const order = {
          id: doc.id,
          ...doc.data(),
        };
        orders.push(order);
        
        // Update stats
        stats.total++;
        if (order.status === 'pending') stats.pending++;
        if (order.status === 'delivered') {
          stats.completed++;
          stats.revenue += order.total || 0;
        }
        if (order.status === 'cancelled') stats.cancelled++;
      });
      
      return { orders, stats };
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },
  
  // Get order by ID
  async getOrderById(orderId) {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.ORDERS)
        .doc(orderId)
        .get();
      
      if (doc.exists) {
        return {
          id: doc.id,
          ...doc.data(),
        };
      }
      throw new Error('Order not found');
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  },
  
  // Create new order
  async createOrder(orderData) {
    try {
      const orderRef = firestore().collection(COLLECTIONS.ORDERS).doc();
      
      // Generate order ID with timestamp
      const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      const order = {
        id: orderId,
        orderNumber: orderId,
        ...orderData,
        status: ORDER_STATUS.PENDING,
        statusHistory: [{
          status: ORDER_STATUS.PENDING,
          timestamp: Date.now(),
          note: 'Order placed successfully',
        }],
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await orderRef.set(order);
      
      // Update product stock for each item
      for (const item of order.items) {
        await this.updateProductStock(item.productId, -item.quantity);
      }
      
      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },
  
  // Update order status
  async updateOrderStatus(orderId, status, note = '') {
    try {
      const timestamp = Date.now();
      
      await firestore()
        .collection(COLLECTIONS.ORDERS)
        .doc(orderId)
        .update({
          status,
          statusHistory: firestore.FieldValue.arrayUnion({
            status,
            timestamp,
            note,
          }),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      // If order is delivered, update completion time
      if (status === ORDER_STATUS.DELIVERED) {
        await firestore()
          .collection(COLLECTIONS.ORDERS)
          .doc(orderId)
          .update({
            deliveredAt: firestore.FieldValue.serverTimestamp(),
          });
      }
      
      // Return updated order
      return this.getOrderById(orderId);
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  },
  
  // Cancel order
  async cancelOrder(orderId, reason) {
    try {
      // First, get the order to check status
      const order = await this.getOrderById(orderId);
      
      if (order.status === ORDER_STATUS.DELIVERED) {
        throw new Error('Cannot cancel a delivered order');
      }
      
      if (order.status === ORDER_STATUS.CANCELLED) {
        throw new Error('Order is already cancelled');
      }
      
      // Update order status
      await this.updateOrderStatus(orderId, ORDER_STATUS.CANCELLED, reason);
      
      // Restore product stock
      for (const item of order.items) {
        await this.updateProductStock(item.productId, item.quantity);
      }
      
      return this.getOrderById(orderId);
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw error;
    }
  },
  
  // Assign order to courier
  async assignToCourier(orderId, courierId, courierName, courierPhone) {
    try {
      await firestore()
        .collection(COLLECTIONS.ORDERS)
        .doc(orderId)
        .update({
          courierId,
          courierName,
          courierPhone,
          assignedAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      // Update status to picking
      await this.updateOrderStatus(orderId, ORDER_STATUS.PICKING, 'Assigned to courier');
      
      return this.getOrderById(orderId);
    } catch (error) {
      console.error('Error assigning order:', error);
      throw error;
    }
  },
  
  // Update order tracking
  async updateOrderTracking(orderId, location, estimatedDelivery) {
    try {
      await firestore()
        .collection(COLLECTIONS.ORDERS)
        .doc(orderId)
        .update({
          currentLocation: location,
          estimatedDelivery,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      return this.getOrderById(orderId);
    } catch (error) {
      console.error('Error updating tracking:', error);
      throw error;
    }
  },
  
  // Helper function to update product stock
  async updateProductStock(productId, quantityChange) {
    try {
      const productRef = firestore().collection(COLLECTIONS.PRODUCTS).doc(productId);
      const productDoc = await productRef.get();
      
      if (!productDoc.exists) {
        throw new Error('Product not found');
      }
      
      const product = productDoc.data();
      const newStock = Math.max(0, (product.stock || 0) + quantityChange);
      
      await productRef.update({
        stock: newStock,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      
      return newStock;
    } catch (error) {
      console.error('Error updating product stock:', error);
      throw error;
    }
  },
  
  // Get order analytics
  async getOrderAnalytics(userId, role, period = 'month') {
    try {
      const now = new Date();
      let startDate;
      
      switch (period) {
        case 'day':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          break;
        case 'year':
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      }
      
      let query = firestore()
        .collection(COLLECTIONS.ORDERS)
        .where('createdAt', '>=', startDate);
      
      if (role === 'customer') {
        query = query.where('customerId', '==', userId);
      } else if (role === 'shop_owner') {
        query = query.where('shopIds', 'array-contains', userId);
      } else if (role === 'courier') {
        query = query.where('courierId', '==', userId);
      }
      
      const snapshot = await query.get();
      
      const analytics = {
        totalOrders: 0,
        completedOrders: 0,
        pendingOrders: 0,
        cancelledOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        itemsSold: 0,
        dailyStats: {},
      };
      
      snapshot.forEach((doc) => {
        const order = doc.data();
        const date = order.createdAt.toDate().toDateString();
        
        analytics.totalOrders++;
        
        if (order.status === ORDER_STATUS.DELIVERED) {
          analytics.completedOrders++;
          analytics.totalRevenue += order.total || 0;
          analytics.itemsSold += order.items.reduce((sum, item) => sum + item.quantity, 0);
        } else if (order.status === ORDER_STATUS.PENDING || order.status === ORDER_STATUS.PICKING || order.status === ORDER_STATUS.EN_ROUTE) {
          analytics.pendingOrders++;
        } else if (order.status === ORDER_STATUS.CANCELLED) {
          analytics.cancelledOrders++;
        }
        
        // Daily stats
        if (!analytics.dailyStats[date]) {
          analytics.dailyStats[date] = {
            orders: 0,
            revenue: 0,
            items: 0,
          };
        }
        
        analytics.dailyStats[date].orders++;
        if (order.status === ORDER_STATUS.DELIVERED) {
          analytics.dailyStats[date].revenue += order.total || 0;
          analytics.dailyStats[date].items += order.items.reduce((sum, item) => sum + item.quantity, 0);
        }
      });
      
      analytics.averageOrderValue = analytics.completedOrders > 0 
        ? analytics.totalRevenue / analytics.completedOrders 
        : 0;
      
      return analytics;
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    }
  },
};