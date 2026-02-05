import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../../config/theme';
import { useAuth } from '../../../hooks/useAuth';
import { useOrders, useProducts } from '../../../hooks/useFirestore';
import Header from '../../../components/layout/Header';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loading from '../../../components/common/Loading';
import {
  TrendingUp,
  Package,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Bike,
  DollarSign,
  Users,
  Clock,
  AlertCircle,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Target,
} from 'lucide-react-native';
import { formatters } from '../../../utils/formatters';
import { LineChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    todayRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    lowStockItems: 0,
    topProduct: null,
  });
  const [salesData, setSalesData] = useState([]);
  const [predictions, setPredictions] = useState([]);

  const { data: orders, loading: ordersLoading, refresh: refreshOrders } = useOrders(user?.id, 'shop_owner');
  const { data: products, loading: productsLoading, refresh: refreshProducts } = useProducts({ shopId: user?.id });

  const loading = ordersLoading || productsLoading;

  useEffect(() => {
    calculateStats();
    generateSalesData();
    generatePredictions();
  }, [orders, products]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshOrders(), refreshProducts()]);
    setRefreshing(false);
  };

  const calculateStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayOrders = orders.filter(order => {
      const orderDate = order.createdAt?.toDate();
      return orderDate >= today && order.status === 'delivered';
    });
    
    const deliveredOrders = orders.filter(order => order.status === 'delivered');
    const pendingOrders = orders.filter(order => 
      order.status === 'pending' || order.status === 'picking'
    );
    
    const lowStockItems = products.filter(product => product.stock < 10).length;
    
    const totalRevenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0);
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    
    // Find top product
    const productSales = {};
    deliveredOrders.forEach(order => {
      order.items?.forEach(item => {
        if (item.shopId === user?.id) {
          productSales[item.productId] = (productSales[item.productId] || 0) + item.quantity;
        }
      });
    });
    
    const topProductId = Object.keys(productSales).reduce((a, b) => 
      productSales[a] > productSales[b] ? a : b, null
    );
    
    const topProduct = products.find(p => p.id === topProductId);
    
    setStats({
      totalRevenue,
      todayRevenue,
      totalOrders: deliveredOrders.length,
      pendingOrders: pendingOrders.length,
      lowStockItems,
      topProduct,
    });
  };

  const generateSalesData = () => {
    // Generate mock sales data for the last 7 days
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = days.map(day => ({
      day,
      sales: Math.floor(Math.random() * 1000) + 500,
    }));
    setSalesData(data);
  };

  const generatePredictions = () => {
    // Mock AI predictions
    const mockPredictions = [
      {
        productName: "Milk 2L",
        reasoning: "Cold weather increases hot beverage consumption. Expected 30% demand spike.",
        suggestedAction: "Increase stock by 50%",
        urgency: "high",
      },
      {
        productName: "White Bread",
        reasoning: "Daily staple with consistent high demand. Weekend sales typically increase by 40%.",
        suggestedAction: "Order 2 additional cases",
        urgency: "high",
      },
      {
        productName: "Cooking Oil",
        reasoning: "Upcoming community event will increase cooking needs.",
        suggestedAction: "Stock up 20% more",
        urgency: "medium",
      },
    ];
    setPredictions(mockPredictions);
  };

  const handleAddProduct = () => {
    navigation.navigate('AddProduct');
  };

  const handleRequestCourier = () => {
    navigation.navigate('RequestCourier');
  };

  const handleUpdateStock = (product, delta) => {
    // In a real app, this would update the product in Firestore
    Alert.alert('Update Stock', `Stock updated for ${product.name}`);
  };

  const handleViewAnalytics = () => {
    navigation.navigate('Analytics');
  };

  const handleViewOrder = (order) => {
    navigation.navigate('OrderDetail', { orderId: order.id });
  };

  const renderStatsCard = () => (
    <Card style={styles.statsCard} elevation="md">
      <View style={styles.statsHeader}>
        <View>
          <Text style={[styles.statsTitle, { color: theme.colors.text }]}>
            Analytics Dashboard
          </Text>
          <Text style={[styles.statsSubtitle, { color: theme.colors.textSecondary }]}>
            {user?.shopName || 'Your Shop'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.revenueChange, { backgroundColor: stats.todayRevenue > 0 ? '#D1FAE5' : '#FEE2E2' }]}
        >
          <ArrowUpRight size={16} color={stats.todayRevenue > 0 ? '#10B981' : '#EF4444'} />
          <Text style={[styles.revenueChangeText, { color: stats.todayRevenue > 0 ? '#10B981' : '#EF4444' }]}>
            +18.5%
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#DBEAFE' }]}>
            <DollarSign size={24} color="#3B82F6" />
          </View>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {formatters.currency.format(stats.todayRevenue)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Today's Revenue
          </Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#D1FAE5' }]}>
            <ShoppingCart size={24} color="#10B981" />
          </View>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {stats.totalOrders}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Total Orders
          </Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
            <Clock size={24} color="#F59E0B" />
          </View>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {stats.pendingOrders}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Pending Orders
          </Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: '#FEE2E2' }]}>
            <AlertCircle size={24} color="#EF4444" />
          </View>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {stats.lowStockItems}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Low Stock Items
          </Text>
        </View>
      </View>
    </Card>
  );

  const renderSalesChart = () => (
    <Card style={styles.chartCard} elevation="sm">
      <View style={styles.chartHeader}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Revenue Growth
        </Text>
        <Text style={[styles.chartPeriod, { color: theme.colors.textSecondary }]}>
          Last 7 Days
        </Text>
      </View>
      
      <LineChart
        data={{
          labels: salesData.map(d => d.day),
          datasets: [{
            data: salesData.map(d => d.sales),
          }],
        }}
        width={width - 64}
        height={200}
        chartConfig={{
          backgroundColor: '#FFFFFF',
          backgroundGradientFrom: '#FFFFFF',
          backgroundGradientTo: '#FFFFFF',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(249, 115, 22, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
          style: {
            borderRadius: 16,
          },
          propsForDots: {
            r: '6',
            strokeWidth: '2',
            stroke: '#FFFFFF',
          },
        }}
        bezier
        style={styles.chart}
        withVerticalLines={false}
        withHorizontalLines={false}
        withInnerLines={false}
        withOuterLines={false}
      />
    </Card>
  );

  const renderQuickActions = () => (
    <View style={styles.actionsSection}>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleAddProduct}
        activeOpacity={0.8}
      >
        <Plus size={24} color="#FFFFFF" />
        <Text style={styles.actionText}>Post Item</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: '#1F2937' }]}
        onPress={handleRequestCourier}
        activeOpacity={0.8}
      >
        <Bike size={24} color="#FFFFFF" />
        <Text style={styles.actionText}>Dispatch</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: '#3B82F6' }]}
        onPress={handleViewAnalytics}
        activeOpacity={0.8}
      >
        <BarChart3 size={24} color="#FFFFFF" />
        <Text style={styles.actionText}>Analytics</Text>
      </TouchableOpacity>
    </View>
  );

  const renderProductItem = ({ item }) => (
    <Card style={styles.productItem} elevation="sm">
      <View style={styles.productHeader}>
        <Text style={[styles.productName, { color: theme.colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.productPrice, { color: theme.colors.text }]}>
          {formatters.currency.format(item.price)}
        </Text>
      </View>
      
      <View style={styles.productControls}>
        <TouchableOpacity
          style={styles.stockButton}
          onPress={() => handleUpdateStock(item, -1)}
        >
          <Minus size={16} color={theme.colors.textSecondary} />
        </TouchableOpacity>
        
        <Text style={[styles.stockCount, { color: item.stock < 10 ? theme.colors.danger : theme.colors.text }]}>
          {item.stock} in stock
        </Text>
        
        <TouchableOpacity
          style={styles.stockButton}
          onPress={() => handleUpdateStock(item, 1)}
        >
          <Plus size={16} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => {/* Handle delete */}}
      >
        <Trash2 size={16} color={theme.colors.textSecondary} />
      </TouchableOpacity>
    </Card>
  );

  const renderPredictionCard = (prediction, index) => (
    <Card key={index} style={styles.predictionCard} elevation="sm">
      <View style={styles.predictionHeader}>
        <Text style={[styles.predictionTitle, { color: theme.colors.text }]}>
          {prediction.productName}
        </Text>
        <View style={[
          styles.urgencyBadge,
          { backgroundColor: prediction.urgency === 'high' ? '#FEE2E2' : '#FEF3C7' },
        ]}>
          <Text style={[
            styles.urgencyText,
            { color: prediction.urgency === 'high' ? '#DC2626' : '#D97706' },
          ]}>
            {prediction.urgency}
          </Text>
        </View>
      </View>
      
      <Text style={[styles.predictionReason, { color: theme.colors.textSecondary }]}>
        {prediction.reasoning}
      </Text>
      
      <Button
        title={prediction.suggestedAction}
        variant="outline"
        size="small"
        style={styles.predictionAction}
      />
    </Card>
  );

  const renderTopProduct = () => {
    if (!stats.topProduct) return null;
    
    return (
      <Card style={styles.topProductCard} elevation="sm">
        <View style={styles.topProductHeader}>
          <Activity size={20} color={theme.colors.primary} />
          <Text style={[styles.topProductTitle, { color: theme.colors.text }]}>
            Top Performing Product
          </Text>
        </View>
        
        <View style={styles.topProductInfo}>
          <Text style={[styles.topProductName, { color: theme.colors.text }]}>
            {stats.topProduct.name}
          </Text>
          <Text style={[styles.topProductDetails, { color: theme.colors.textSecondary }]}>
            {formatters.currency.format(stats.topProduct.price)} • {stats.topProduct.stock} in stock
          </Text>
        </View>
        
        <View style={styles.topProductStats}>
          <View style={styles.topProductStat}>
            <TrendingUp size={16} color={theme.colors.success} />
            <Text style={[styles.topProductStatText, { color: theme.colors.success }]}>
              +24% sales
            </Text>
          </View>
          <View style={styles.topProductStat}>
            <Target size={16} color={theme.colors.primary} />
            <Text style={[styles.topProductStatText, { color: theme.colors.primary }]}>
              High demand
            </Text>
          </View>
        </View>
      </Card>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Shop Dashboard" showBack={false} />
        <Loading.FullScreen visible={true} text="Loading dashboard..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Shop Dashboard" showBack={false} showNotifications />
      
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
        {renderStatsCard()}
        {renderSalesChart()}
        {renderQuickActions()}
        {renderTopProduct()}
        
        {/* Active Stock */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Active Stock ({products.length})
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Inventory')}>
              <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>
                Manage All
              </Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.productsScroll}
          >
            {products.slice(0, 5).map((product, index) => (
              <Card key={product.id} style={styles.productCard} elevation="sm">
                <View style={styles.productImagePlaceholder}>
                  <Package size={32} color={theme.colors.textSecondary} />
                </View>
                <Text style={[styles.productCardName, { color: theme.colors.text }]} numberOfLines={1}>
                  {product.name}
                </Text>
                <Text style={[styles.productCardPrice, { color: theme.colors.text }]}>
                  {formatters.currency.format(product.price)}
                </Text>
                <Text style={[
                  styles.productCardStock,
                  { color: product.stock < 10 ? theme.colors.danger : theme.colors.success },
                ]}>
                  {product.stock} in stock
                </Text>
              </Card>
            ))}
          </ScrollView>
        </View>
        
        {/* AI Predictions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              AI Forecasting
            </Text>
            <View style={styles.liveBadge}>
              <Activity size={12} color="#10B981" />
              <Text style={[styles.liveText, { color: '#10B981' }]}>
                Live AI
              </Text>
            </View>
          </View>
          
          {predictions.map((prediction, index) => renderPredictionCard(prediction, index))}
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
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  statsSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  revenueChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  revenueChangeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: (width - 88) / 2,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  chartCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  chartPeriod: {
    fontSize: 12,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  actionsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 20,
    gap: 8,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  liveText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  productsScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  productCard: {
    width: 140,
    marginRight: 12,
    padding: 12,
    alignItems: 'center',
  },
  productImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  productCardName: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  productCardPrice: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  productCardStock: {
    fontSize: 12,
    fontWeight: '600',
  },
  topProductCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 20,
  },
  topProductHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  topProductTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  topProductInfo: {
    marginBottom: 16,
  },
  topProductName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  topProductDetails: {
    fontSize: 14,
  },
  topProductStats: {
    flexDirection: 'row',
    gap: 12,
  },
  topProductStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
  },
  topProductStatText: {
    fontSize: 12,
    fontWeight: '600',
  },
  predictionCard: {
    marginBottom: 12,
    padding: 16,
  },
  predictionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  predictionTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  urgencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgencyText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  predictionReason: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  predictionAction: {
    alignSelf: 'flex-start',
  },
  productItem: {
    marginBottom: 8,
    padding: 16,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: '800',
  },
  productControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 12,
  },
  stockButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stockCount: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 80,
    textAlign: 'center',
  },
  deleteButton: {
    alignSelf: 'center',
    padding: 8,
  },
  spacer: {
    height: 32,
  },
});

export default DashboardScreen;