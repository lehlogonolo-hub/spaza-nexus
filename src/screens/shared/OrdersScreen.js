import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  Alert,
} from 'react-native';
import { useTheme } from '../../config/theme';
import { useAuth } from '../../hooks/useAuth';
import { useOrders } from '../../hooks/useFirestore';
import Header from '../../components/layout/Header';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import {
  Package,
  Clock,
  MapPin,
  CheckCircle2,
  Truck,
  ShoppingBag,
  Filter,
  Search,
  ChevronRight,
  Phone,
  MessageSquare,
  Star,
  X,
  AlertCircle,
  Calendar,
  DollarSign,
} from 'lucide-react-native';
import { formatters } from '../../utils/formatters';
import { ORDER_STATUS } from '../../config/constants';

const OrdersScreen = ({ navigation, route }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  const { 
    data: orders, 
    loading, 
    error, 
    refresh,
    updateDocument,
  } = useOrders(user?.id, user?.role);

  const filters = [
    { id: 'all', label: 'All', count: orders.length },
    { id: 'pending', label: 'Pending', count: orders.filter(o => o.status === 'pending').length },
    { id: 'active', label: 'Active', count: orders.filter(o => o.status === 'picking' || o.status === 'picked up' || o.status === 'en route').length },
    { id: 'completed', label: 'Completed', count: orders.filter(o => o.status === 'delivered').length },
    { id: 'cancelled', label: 'Cancelled', count: orders.filter(o => o.status === 'cancelled').length },
  ];

  useEffect(() => {
    if (route.params?.orderId) {
      const order = orders.find(o => o.id === route.params.orderId);
      if (order) {
        setSelectedOrder(order);
      }
    }
  }, [route.params?.orderId, orders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const getFilteredOrders = () => {
    switch (activeFilter) {
      case 'pending':
        return orders.filter(order => order.status === 'pending');
      case 'active':
        return orders.filter(order => 
          order.status === 'picking' || 
          order.status === 'picked up' || 
          order.status === 'en route'
        );
      case 'completed':
        return orders.filter(order => order.status === 'delivered');
      case 'cancelled':
        return orders.filter(order => order.status === 'cancelled');
      default:
        return orders;
    }
  };

  const handleOrderPress = (order) => {
    if (user?.role === 'courier') {
      navigation.navigate('OrderDetail', { orderId: order.id });
    } else {
      setSelectedOrder(order);
    }
  };

  const handleTrackOrder = (order) => {
    navigation.navigate('Tracking', { orderId: order.id });
  };

  const handleContactSeller = (order) => {
    // In a real app, this would open contact options
    Alert.alert('Contact', `Contact seller for order #${order.orderNumber}`);
  };

  const handleCancelOrder = (order) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDocument(order.id, {
                status: 'cancelled',
                cancellationReason: 'Cancelled by customer',
                statusHistory: [...(order.statusHistory || []), {
                  status: 'cancelled',
                  timestamp: Date.now(),
                  note: 'Cancelled by customer',
                }],
              });
              Alert.alert('Success', 'Order cancelled successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  const handleReorder = (order) => {
    Alert.alert('Reorder', 'Add all items to cart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Add to Cart',
        style: 'default',
        onPress: () => {
          // In a real app, this would add all items to cart
          Alert.alert('Success', 'Items added to cart');
          navigation.navigate('Cart');
        },
      },
    ]);
  };

  const handleRateOrder = (order) => {
    navigation.navigate('RateOrder', { orderId: order.id });
  };

  const getStatusProgress = (status) => {
    const steps = ['pending', 'picking', 'picked up', 'en route', 'delivered'];
    const currentStep = steps.indexOf(status);
    return currentStep >= 0 ? (currentStep / (steps.length - 1)) * 100 : 0;
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'pending':
        return { step: 1, label: 'Order Placed', color: theme.colors.warning };
      case 'picking':
        return { step: 2, label: 'Being Prepared', color: theme.colors.info };
      case 'picked up':
        return { step: 3, label: 'Ready for Delivery', color: theme.colors.primary };
      case 'en route':
        return { step: 4, label: 'On the Way', color: theme.colors.secondary };
      case 'delivered':
        return { step: 5, label: 'Delivered', color: theme.colors.success };
      case 'cancelled':
        return { step: 0, label: 'Cancelled', color: theme.colors.danger };
      default:
        return { step: 0, label: 'Unknown', color: theme.colors.textSecondary };
    }
  };

  const renderOrderCard = ({ item: order }) => {
    const statusStep = getStatusStep(order.status);
    const progress = getStatusProgress(order.status);
    
    return (
      <Card
        style={styles.orderCard}
        onPress={() => handleOrderPress(order)}
        elevation="sm"
      >
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View>
            <Text style={[styles.orderNumber, { color: theme.colors.textSecondary }]}>
              #{order.orderNumber || order.id.slice(-8)}
            </Text>
            <Text style={[styles.orderDate, { color: theme.colors.textSecondary }]}>
              {formatters.date.format(order.createdAt?.toDate(), 'datetime')}
            </Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: statusStep.color + '20' }]}>
            <Text style={[styles.statusText, { color: statusStep.color }]}>
              {statusStep.label}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        {order.status !== 'cancelled' && order.status !== 'delivered' && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { 
                    width: `${progress}%`,
                    backgroundColor: statusStep.color,
                  },
                ]} 
              />
            </View>
            <View style={styles.progressSteps}>
              {['Placed', 'Preparing', 'Ready', 'On Way', 'Delivered'].map((label, index) => (
                <View key={label} style={styles.progressStep}>
                  <View 
                    style={[
                      styles.progressDot,
                      { 
                        backgroundColor: progress >= (index * 25) ? statusStep.color : '#E5E7EB',
                        borderColor: progress >= (index * 25) ? statusStep.color : '#E5E7EB',
                      },
                    ]} 
                  />
                  <Text style={[
                    styles.progressLabel,
                    { color: progress >= (index * 25) ? theme.colors.text : theme.colors.textSecondary },
                  ]}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Order Items Preview */}
        <View style={styles.itemsPreview}>
          {order.items?.slice(0, 2).map((item, index) => (
            <View key={index} style={styles.itemPreview}>
              <View style={styles.itemDot} />
              <Text style={[styles.itemName, { color: theme.colors.text }]} numberOfLines={1}>
                {item.quantity}x {item.name}
              </Text>
              <Text style={[styles.itemPrice, { color: theme.colors.text }]}>
                {formatters.currency.format(item.price * item.quantity)}
              </Text>
            </View>
          ))}
          {order.items && order.items.length > 2 && (
            <Text style={[styles.moreItems, { color: theme.colors.textSecondary }]}>
              +{order.items.length - 2} more items
            </Text>
          )}
        </View>

        {/* Order Footer */}
        <View style={styles.orderFooter}>
          <View>
            <Text style={[styles.totalLabel, { color: theme.colors.textSecondary }]}>
              Total
            </Text>
            <Text style={[styles.totalAmount, { color: theme.colors.text }]}>
              {formatters.currency.format(order.total || 0)}
            </Text>
          </View>
          
          <View style={styles.orderActions}>
            {order.status === 'pending' && user?.role === 'customer' && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.danger + '20' }]}
                onPress={() => handleCancelOrder(order)}
              >
                <Text style={[styles.actionText, { color: theme.colors.danger }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            )}
            
            {(order.status === 'picking' || order.status === 'en route') && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.primary + '20' }]}
                onPress={() => handleTrackOrder(order)}
              >
                <Truck size={16} color={theme.colors.primary} />
                <Text style={[styles.actionText, { color: theme.colors.primary }]}>
                  Track
                </Text>
              </TouchableOpacity>
            )}
            
            {order.status === 'delivered' && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.colors.success + '20' }]}
                onPress={() => handleRateOrder(order)}
              >
                <Star size={16} color={theme.colors.success} />
                <Text style={[styles.actionText, { color: theme.colors.success }]}>
                  Rate
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
            >
              <ChevronRight 
                size={20} 
                color={theme.colors.textSecondary}
                style={[
                  expandedOrder === order.id && styles.detailsButtonExpanded,
                ]}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Expanded Details */}
        {expandedOrder === order.id && (
          <View style={styles.expandedDetails}>
            {/* Delivery Address */}
            <View style={styles.detailSection}>
              <MapPin size={16} color={theme.colors.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
                  Delivery Address
                </Text>
                <Text style={[styles.detailText, { color: theme.colors.text }]}>
                  {order.deliveryAddress}
                </Text>
              </View>
            </View>

            {/* Contact */}
            <View style={styles.detailSection}>
              <Phone size={16} color={theme.colors.textSecondary} />
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: theme.colors.textSecondary }]}>
                  Contact
                </Text>
                <Text style={[styles.detailText, { color: theme.colors.text }]}>
                  {order.customerPhone}
                </Text>
              </View>
              <TouchableOpacity style={styles.contactButton}>
                <MessageSquare size={16} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Timeline */}
            <View style={styles.timeline}>
              {order.statusHistory?.slice().reverse().map((update, index) => (
                <View key={index} style={styles.timelineItem}>
                  <View style={styles.timelineDot} />
                  <View style={styles.timelineContent}>
                    <Text style={[styles.timelineStatus, { color: theme.colors.text }]}>
                      {getStatusStep(update.status).label}
                    </Text>
                    <Text style={[styles.timelineTime, { color: theme.colors.textSecondary }]}>
                      {formatters.date.format(update.timestamp, 'datetime')}
                    </Text>
                    {update.note && (
                      <Text style={[styles.timelineNote, { color: theme.colors.textSecondary }]}>
                        {update.note}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>

            {/* Action Buttons */}
            <View style={styles.expandedActions}>
              {order.status === 'delivered' && (
                <Button
                  title="Reorder"
                  icon={ShoppingBag}
                  onPress={() => handleReorder(order)}
                  variant="outline"
                  size="small"
                  style={styles.expandedButton}
                />
              )}
              
              {user?.role === 'customer' && order.status !== 'cancelled' && (
                <Button
                  title="Contact Seller"
                  icon={MessageSquare}
                  onPress={() => handleContactSeller(order)}
                  variant="outline"
                  size="small"
                  style={styles.expandedButton}
                />
              )}
            </View>
          </View>
        )}
      </Card>
    );
  };

  const renderFilters = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filtersScroll}
      contentContainerStyle={styles.filtersContent}
    >
      {filters.map(filter => (
        <TouchableOpacity
          key={filter.id}
          style={[
            styles.filterButton,
            activeFilter === filter.id && [styles.activeFilter, { backgroundColor: theme.colors.primary }],
          ]}
          onPress={() => setActiveFilter(filter.id)}
        >
          <Text
            style={[
              styles.filterText,
              { color: activeFilter === filter.id ? '#FFFFFF' : theme.colors.textSecondary },
            ]}
          >
            {filter.label}
          </Text>
          <View style={[
            styles.filterCount,
            { backgroundColor: activeFilter === filter.id ? '#FFFFFF' : '#F3F4F6' },
          ]}>
            <Text style={[
              styles.filterCountText,
              { color: activeFilter === filter.id ? theme.colors.primary : theme.colors.textSecondary },
            ]}>
              {filter.count}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Package size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
        No orders found
      </Text>
      <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
        {activeFilter === 'all' 
          ? 'You haven\'t placed any orders yet.'
          : `No ${activeFilter} orders found.`}
      </Text>
      {user?.role === 'customer' && activeFilter === 'all' && (
        <Button
          title="Start Shopping"
          icon={ShoppingBag}
          onPress={() => navigation.navigate('Home')}
          style={styles.emptyStateButton}
        />
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="My Orders" showBack />
        <Loading.FullScreen visible={true} text="Loading orders..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="My Orders" showBack showSearch />
      
      {renderFilters()}
      
      <FlatList
        data={getFilteredOrders()}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={renderEmptyState}
        ListHeaderComponent={
          orders.length > 0 ? (
            <View style={styles.statsHeader}>
              <Text style={[styles.statsTitle, { color: theme.colors.text }]}>
                Order History
              </Text>
              <Text style={[styles.statsCount, { color: theme.colors.textSecondary }]}>
                {getFilteredOrders().length} orders
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filtersScroll: {
    maxHeight: 60,
  },
  filtersContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  activeFilter: {
    backgroundColor: '#F97316',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterCount: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
  },
  filterCountText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  statsCount: {
    fontSize: 14,
  },
  orderCard: {
    marginBottom: 16,
    padding: 20,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  orderNumber: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressSteps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
  itemsPreview: {
    marginBottom: 20,
  },
  itemPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#6B7280',
    marginRight: 8,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    marginRight: 8,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  moreItems: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
  },
  orderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailsButton: {
    padding: 4,
  },
  detailsButtonExpanded: {
    transform: [{ rotate: '90deg' }],
  },
  expandedDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  detailSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailContent: {
    flex: 1,
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  detailText: {
    fontSize: 14,
  },
  contactButton: {
    padding: 8,
  },
  timeline: {
    marginTop: 8,
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
    position: 'relative',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F97316',
    marginRight: 12,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  timelineTime: {
    fontSize: 12,
    marginBottom: 2,
  },
  timelineNote: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  expandedActions: {
    flexDirection: 'row',
    gap: 12,
  },
  expandedButton: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 48,
    marginTop: 32,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyStateButton: {
    minWidth: 200,
  },
});

export default OrdersScreen;