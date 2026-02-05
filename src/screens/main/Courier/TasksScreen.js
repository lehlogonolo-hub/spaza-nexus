import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../../config/theme';
import { useAuth } from '../../../hooks/useAuth';
import { useOrders } from '../../../hooks/useFirestore';
import Header from '../../../components/layout/Header';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loading from '../../../components/common/Loading';
import {
  Bike,
  MapPin,
  Navigation,
  PackageCheck,
  Timer,
  Phone,
  User as UserIcon,
  ExternalLink,
  ClipboardCheck,
  Truck,
  Clock,
  DollarSign,
  TrendingUp,
  Battery,
  Wifi,
  Target,
} from 'lucide-react-native';
import { formatters } from '../../../utils/formatters';
import { ORDER_STATUS } from '../../../config/constants';
import { locationService } from '../../../services/locationService';

const { width } = Dimensions.get('window');

const TasksScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [activeTab, setActiveTab] = useState('active');
  const [stats, setStats] = useState({
    todayEarnings: 0,
    todayDeliveries: 0,
    totalEarnings: 0,
    activeTime: '4h 22m',
  });

  const { 
    data: orders, 
    loading, 
    error, 
    refresh,
    updateDocument,
  } = useOrders(user?.id, 'courier');

  const activeOrders = orders.filter(order => 
    order.status !== 'delivered' && order.status !== 'cancelled'
  );

  const completedOrders = orders.filter(order => 
    order.status === 'delivered'
  );

  useEffect(() => {
    // Get current location
    getCurrentLocation();
    
    // Calculate stats
    calculateStats();
  }, [orders]);

  const getCurrentLocation = async () => {
    try {
      const location = await locationService.getCurrentLocation();
      setCurrentLocation(location);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const calculateStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayOrders = orders.filter(order => {
      const orderDate = order.deliveredAt?.toDate();
      return orderDate >= today && order.status === 'delivered';
    });
    
    const todayEarnings = todayOrders.reduce((sum, order) => sum + (order.deliveryFee || 0), 0);
    const totalEarnings = orders
      .filter(order => order.status === 'delivered')
      .reduce((sum, order) => sum + (order.deliveryFee || 0), 0);
    
    setStats({
      todayEarnings,
      todayDeliveries: todayOrders.length,
      totalEarnings,
      activeTime: '4h 22m',
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const updateOrderStatus = async (order, newStatus) => {
    try {
      const note = getStatusNote(newStatus);
      
      await updateDocument(order.id, {
        status: newStatus,
        statusHistory: [...(order.statusHistory || []), {
          status: newStatus,
          timestamp: Date.now(),
          note,
        }],
        updatedAt: new Date(),
      });
      
      // If accepting order, assign courier
      if (newStatus === 'picking') {
        await updateDocument(order.id, {
          courierId: user.id,
          courierName: user.name,
          courierPhone: user.phone,
        });
      }
      
      Alert.alert('Success', `Order status updated to ${formatters.order.formatStatus(newStatus)}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const getStatusNote = (status) => {
    switch (status) {
      case 'picking':
        return 'Courier accepted the delivery request';
      case 'picked up':
        return 'All items collected from shops';
      case 'en route':
        return 'Courier is on the way to delivery location';
      case 'delivered':
        return 'Order delivered successfully';
      default:
        return 'Status updated';
    }
  };

  const handleCallCustomer = (phone) => {
    Alert.alert('Call Customer', `Call ${phone}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Call', style: 'default', onPress: () => {
        // In a real app, this would use Linking to open phone app
        Alert.alert('Call', `Calling ${phone}...`);
      }},
    ]);
  };

  const handleNavigate = (address) => {
    Alert.alert('Navigate', `Open navigation to ${address}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Navigate', style: 'default', onPress: () => {
        // In a real app, this would open maps app
        Alert.alert('Navigation', 'Opening navigation app...');
      }},
    ]);
  };

  const handleStartShift = () => {
    Alert.alert('Start Shift', 'You are now available for deliveries!');
  };

  const handleEndShift = () => {
    Alert.alert('End Shift', 'Shift ended. Earnings recorded.');
  };

  const renderOrderCard = (order) => {
    const statusColor = formatters.order.getStatusColor(order.status);
    const statusText = formatters.order.formatStatus(order.status);
    
    const getActionButton = () => {
      switch (order.status) {
        case 'pending':
          return (
            <Button
              title="Accept & Start Picking"
              icon={Bike}
              onPress={() => updateOrderStatus(order, 'picking')}
              style={styles.acceptButton}
              fullWidth
            />
          );
        case 'picking':
          return (
            <Button
              title="Items Collected"
              icon={ClipboardCheck}
              onPress={() => updateOrderStatus(order, 'picked up')}
              variant="secondary"
              fullWidth
            />
          );
        case 'picked up':
          return (
            <Button
              title="Start Delivery"
              icon={Truck}
              onPress={() => updateOrderStatus(order, 'en route')}
              fullWidth
            />
          );
        case 'en route':
          return (
            <Button
              title="Confirm Handover"
              icon={PackageCheck}
              onPress={() => updateOrderStatus(order, 'delivered')}
              variant="success"
              fullWidth
            />
          );
        default:
          return null;
      }
    };

    return (
      <Card key={order.id} style={styles.orderCard} elevation="md">
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <Text style={[styles.orderId, { color: theme.colors.textSecondary }]}>
              #{order.orderNumber || order.id.slice(-6)}
            </Text>
            <View style={[styles.orderTypeBadge, { backgroundColor: order.deliveryType === 'shop_request' ? '#DBEAFE' : '#FEF3C7' }]}>
              <Text style={[styles.orderTypeText, { color: order.deliveryType === 'shop_request' ? '#1E40AF' : '#92400E' }]}>
                {order.deliveryType === 'shop_request' ? 'Shop Dispatch' : 'Smart Basket'}
              </Text>
            </View>
          </View>
          
          <View style={styles.orderEarnings}>
            <Text style={[styles.earningsAmount, { color: theme.colors.text }]}>
              R {(order.deliveryFee || 25).toFixed(2)}
            </Text>
            <Text style={[styles.earningsLabel, { color: theme.colors.textSecondary }]}>
              Earnings
            </Text>
          </View>
        </View>

        {/* Customer Info */}
        <Card style={styles.customerCard}>
          <View style={styles.customerHeader}>
            <View style={styles.customerInfo}>
              <UserIcon size={20} color={theme.colors.textSecondary} />
              <View style={styles.customerDetails}>
                <Text style={[styles.customerName, { color: theme.colors.text }]}>
                  {order.customerName}
                </Text>
                <Text style={[styles.customerLabel, { color: theme.colors.textSecondary }]}>
                  Contact Customer
                </Text>
              </View>
            </View>
            
            <TouchableOpacity
              style={[styles.callButton, { backgroundColor: theme.colors.success }]}
              onPress={() => handleCallCustomer(order.customerPhone)}
            >
              <Phone size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Delivery Timeline */}
        <View style={styles.timelineContainer}>
          <View style={styles.timeline}>
            {/* Pickup Point */}
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: statusColor }]} />
              <View style={styles.timelineContent}>
                <Text style={[styles.timelineLabel, { color: theme.colors.textSecondary }]}>
                  Collect From
                </Text>
                <Text style={[styles.timelineText, { color: theme.colors.text }]}>
                  {order.shops?.length || 1} Spaza Nodes
                </Text>
                {order.shopNames && (
                  <Text style={[styles.timelineSubtext, { color: theme.colors.primary }]}>
                    {order.shopNames.join(', ')}
                  </Text>
                )}
              </View>
            </View>

            {/* Delivery Point */}
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, { backgroundColor: '#111827' }]} />
              <View style={styles.timelineContent}>
                <View style={styles.deliveryHeader}>
                  <Text style={[styles.timelineLabel, { color: theme.colors.textSecondary }]}>
                    Drop-off At
                  </Text>
                  <TouchableOpacity onPress={() => handleNavigate(order.deliveryAddress)}>
                    <ExternalLink size={16} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <Text style={[styles.timelineText, { color: theme.colors.text }]}>
                  {order.deliveryAddress}
                </Text>
                <View style={styles.etaContainer}>
                  <Timer size={12} color={theme.colors.success} />
                  <Text style={[styles.etaText, { color: theme.colors.success }]}>
                    ETA 14 Mins
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Action Button */}
        {getActionButton()}

        {/* Order Info */}
        <View style={styles.orderInfo}>
          <View style={styles.infoItem}>
            <Clock size={14} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              {formatters.date.format(order.createdAt?.toDate(), 'time')}
            </Text>
          </View>
          
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {statusText}
            </Text>
          </View>
        </View>
      </Card>
    );
  };

  const renderStatsCard = () => (
    <Card style={styles.statsCard} elevation="sm">
      <View style={styles.statsHeader}>
        <Text style={[styles.statsTitle, { color: theme.colors.text }]}>
          Today's Session
        </Text>
        <View style={styles.onlineStatus}>
          <View style={[styles.statusDot, { backgroundColor: theme.colors.success }]} />
          <Text style={[styles.statusText, { color: theme.colors.success }]}>
            Online
          </Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <DollarSign size={24} color={theme.colors.primary} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            R {stats.todayEarnings.toFixed(2)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Today's Earnings
          </Text>
        </View>

        <View style={styles.statItem}>
          <PackageCheck size={24} color={theme.colors.success} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {stats.todayDeliveries}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Deliveries
          </Text>
        </View>

        <View style={styles.statItem}>
          <Clock size={24} color={theme.colors.warning} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {stats.activeTime}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Active Time
          </Text>
        </View>

        <View style={styles.statItem}>
          <TrendingUp size={24} color={theme.colors.info} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            R {stats.totalEarnings.toFixed(2)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Total Earnings
          </Text>
        </View>
      </View>

      <View style={styles.statsActions}>
        <Button
          title="Start Shift"
          icon={Battery}
          onPress={handleStartShift}
          variant="outline"
          size="small"
          style={styles.shiftButton}
        />
        <Button
          title="End Shift"
          icon={Wifi}
          onPress={handleEndShift}
          variant="outline"
          size="small"
          style={styles.shiftButton}
        />
      </View>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Bike size={80} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
        No active tasks
      </Text>
      <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
        {activeTab === 'active' 
          ? 'You\'ll see delivery requests here when they become available.' 
          : 'Completed deliveries will appear here.'}
      </Text>
      {activeTab === 'active' && (
        <Button
          title="Refresh for New Tasks"
          icon={Target}
          onPress={onRefresh}
          variant="outline"
          style={styles.emptyStateButton}
        />
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Delivery Tasks" showBack={false} />
        <Loading.FullScreen visible={true} text="Loading tasks..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Delivery Tasks" showBack={false} showNotifications />
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Stats Card */}
        {renderStatsCard()}

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'active' && [styles.activeTab, { borderBottomColor: theme.colors.primary }],
            ]}
            onPress={() => setActiveTab('active')}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'active' ? theme.colors.primary : theme.colors.textSecondary },
              ]}
            >
              Active ({activeOrders.length})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'completed' && [styles.activeTab, { borderBottomColor: theme.colors.primary }],
            ]}
            onPress={() => setActiveTab('completed')}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'completed' ? theme.colors.primary : theme.colors.textSecondary },
              ]}
            >
              Completed ({completedOrders.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Orders List */}
        <View style={styles.ordersContainer}>
          {activeTab === 'active' ? (
            activeOrders.length > 0 ? (
              activeOrders.map(order => renderOrderCard(order))
            ) : (
              renderEmptyState()
            )
          ) : (
            completedOrders.length > 0 ? (
              completedOrders.map(order => renderOrderCard(order))
            ) : (
              renderEmptyState()
            )
          )}
        </View>
        
        {/* Spacer */}
        <View style={styles.spacer} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsCard: {
    margin: 16,
    padding: 20,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  onlineStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    minWidth: (width - 72) / 2,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  statsActions: {
    flexDirection: 'row',
    gap: 12,
  },
  shiftButton: {
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  ordersContainer: {
    paddingHorizontal: 16,
    gap: 16,
  },
  orderCard: {
    padding: 20,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  orderIdContainer: {
    flex: 1,
  },
  orderId: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  orderTypeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderTypeText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  orderEarnings: {
    alignItems: 'flex-end',
  },
  earningsAmount: {
    fontSize: 24,
    fontWeight: '700',
  },
  earningsLabel: {
    fontSize: 12,
  },
  customerCard: {
    backgroundColor: '#F9FAFB',
    borderWidth: 0,
    padding: 16,
    marginBottom: 20,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  customerDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  customerLabel: {
    fontSize: 12,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineContainer: {
    marginBottom: 20,
  },
  timeline: {
    position: 'relative',
    paddingLeft: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
    position: 'relative',
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    position: 'absolute',
    left: -6,
    top: 0,
    zIndex: 1,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  timelineContent: {
    flex: 1,
    marginLeft: 24,
  },
  timelineLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  timelineText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  timelineSubtext: {
    fontSize: 12,
    fontWeight: '500',
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  etaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  acceptButton: {
    marginBottom: 16,
  },
  orderInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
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
  spacer: {
    height: 32,
  },
});

export default TasksScreen;