import React, { createContext, useState, useContext, useEffect } from 'react';
import { firestore, COLLECTIONS } from '../config/firebase';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOrder, setActiveOrder] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      setupOrdersListener();
    }
    return () => {
      // Cleanup listener
    };
  }, [user]);

  const setupOrdersListener = () => {
    let query = firestore().collection(COLLECTIONS.ORDERS);

    // Filter orders based on user role
    switch (user.role) {
      case 'customer':
        query = query.where('customerId', '==', user.id);
        break;
      case 'shop_owner':
        query = query.where('shopIds', 'array-contains', user.id);
        break;
      case 'courier':
        query = query.where('courierId', '==', user.id);
        break;
      default:
        break;
    }

    // Order by creation time (newest first)
    query = query.orderBy('createdAt', 'desc');

    return query.onSnapshot(
      (snapshot) => {
        const ordersList = [];
        let foundActiveOrder = null;

        snapshot.forEach((doc) => {
          const order = {
            id: doc.id,
            ...doc.data(),
          };
          ordersList.push(order);

          // Find active order for customer
          if (user.role === 'customer' && 
              order.status !== 'delivered' && 
              order.status !== 'cancelled') {
            foundActiveOrder = order;
          }
        });

        setOrders(ordersList);
        setActiveOrder(foundActiveOrder);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching orders:', error);
        setLoading(false);
      }
    );
  };

  const createOrder = async (orderData) => {
    try {
      const orderRef = firestore().collection(COLLECTIONS.ORDERS).doc();
      
      const order = {
        id: orderRef.id,
        ...orderData,
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
        status: 'pending',
        statusHistory: [{
          status: 'pending',
          timestamp: Date.now(),
          note: 'Order placed',
        }],
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };

      await orderRef.set(order);
      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  };

  const updateOrderStatus = async (orderId, newStatus, note = '') => {
    try {
      const orderRef = firestore().collection(COLLECTIONS.ORDERS).doc(orderId);
      const timestamp = Date.now();

      await orderRef.update({
        status: newStatus,
        statusHistory: firestore.FieldValue.arrayUnion({
          status: newStatus,
          timestamp,
          note,
        }),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      // If assigning to courier
      if (newStatus === 'picking' && user.role === 'courier') {
        await orderRef.update({
          courierId: user.id,
          courierName: user.name,
          courierPhone: user.phone,
        });
      }
    } catch (error) {
      console.error('Error updating order:', error);
      throw error;
    }
  };

  const cancelOrder = async (orderId, reason) => {
    try {
      await updateOrderStatus(orderId, 'cancelled', reason);
    } catch (error) {
      throw error;
    }
  };

  const getOrderById = (orderId) => {
    return orders.find(order => order.id === orderId);
  };

  const getOrdersByStatus = (status) => {
    return orders.filter(order => order.status === status);
  };

  const getTodayOrders = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return orders.filter(order => {
      const orderDate = order.createdAt?.toDate();
      return orderDate >= today;
    });
  };

  const getOrderStats = () => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const completedOrders = orders.filter(o => o.status === 'delivered').length;
    const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
    const totalRevenue = orders
      .filter(o => o.status === 'delivered')
      .reduce((sum, order) => sum + (order.total || 0), 0);

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalRevenue,
    };
  };

  const value = {
    orders,
    loading,
    activeOrder,
    createOrder,
    updateOrderStatus,
    cancelOrder,
    getOrderById,
    getOrdersByStatus,
    getTodayOrders,
    getOrderStats,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};