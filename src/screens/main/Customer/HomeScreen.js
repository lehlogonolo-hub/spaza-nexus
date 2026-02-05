import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  FlatList,
  TextInput,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../../config/theme';
import { useAuth } from '../../../hooks/useAuth';
import { useProducts, useShops } from '../../../hooks/useFirestore';
import { useCart } from '../../../context/CartContext';
import Header from '../../../components/layout/Header';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loading from '../../../components/common/Loading';
import {
  Search,
  Filter,
  Star,
  Plus,
  Minus,
  ShoppingBag,
  Clock,
  MapPin,
  ChevronRight,
  Flame,
  Award,
  TrendingUp,
  Package,
} from 'lucide-react-native';
import { formatters } from '../../../utils/formatters';
import { PRODUCT_CATEGORIES } from '../../../config/constants';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const { addToCart, cartItems } = useCart();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showCartBadge, setShowCartBadge] = useState(false);

  const { 
    data: products, 
    loading, 
    error, 
    refresh,
  } = useProducts();

  const { data: shops } = useShops();

  const featuredProducts = products.slice(0, 5);
  const nearbyShops = shops.slice(0, 3);

  useEffect(() => {
    setShowCartBadge(cartItems.length > 0);
  }, [cartItems]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleProductPress = (product) => {
    navigation.navigate('ProductDetail', { productId: product.id });
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    // Show success feedback
    setShowCartBadge(true);
  };

  const handleShopPress = (shop) => {
    navigation.navigate('Shop', { shopId: shop.id });
  };

  const handleSearch = () => {
    navigation.navigate('Search', { query: searchQuery });
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = searchQuery === '' || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = activeCategory === 'All' || 
      product.category === activeCategory;
    
    return matchesSearch && matchesCategory;
  });

  const renderCategoryButton = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        activeCategory === item && [styles.activeCategory, { backgroundColor: theme.colors.primary }],
      ]}
      onPress={() => setActiveCategory(item)}
    >
      <Text
        style={[
          styles.categoryText,
          { color: activeCategory === item ? '#FFFFFF' : theme.colors.textSecondary },
        ]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderProductCard = ({ item }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => handleProductPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.productImageContainer}>
        <Image
          source={{ uri: item.image }}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={styles.productRating}>
          <Star size={12} color="#F59E0B" fill="#F59E0B" />
          <Text style={styles.ratingText}>{item.rating || 4.5}</Text>
        </View>
        {item.stock < 10 && (
          <View style={styles.lowStockBadge}>
            <Text style={styles.lowStockText}>Low Stock</Text>
          </View>
        )}
      </View>

      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: theme.colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.productShop, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {item.shopName}
        </Text>
        
        <View style={styles.productFooter}>
          <View>
            <Text style={[styles.productPrice, { color: theme.colors.text }]}>
              {formatters.currency.format(item.price)}
            </Text>
            <Text style={[styles.productStock, { color: item.stock < 10 ? theme.colors.danger : theme.colors.success }]}>
              {item.stock} in stock
            </Text>
          </View>
          
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => handleAddToCart(item)}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderFeaturedProduct = ({ item, index }) => (
    <TouchableOpacity
      style={styles.featuredCard}
      onPress={() => handleProductPress(item)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: item.image }}
        style={styles.featuredImage}
        resizeMode="cover"
      />
      <View style={styles.featuredOverlay}>
        <View style={styles.featuredBadge}>
          <Flame size={16} color="#FFFFFF" />
          <Text style={styles.featuredBadgeText}>Trending</Text>
        </View>
        <View style={styles.featuredInfo}>
          <Text style={styles.featuredName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.featuredPrice}>
            {formatters.currency.format(item.price)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderShopCard = ({ item }) => (
    <TouchableOpacity
      style={styles.shopCard}
      onPress={() => handleShopPress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: item.image || 'https://picsum.photos/seed/shop/300/300' }}
        style={styles.shopImage}
        resizeMode="cover"
      />
      <View style={styles.shopInfo}>
        <Text style={[styles.shopName, { color: theme.colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.shopRating}>
          <Star size={12} color="#F59E0B" fill="#F59E0B" />
          <Text style={[styles.shopRatingText, { color: theme.colors.textSecondary }]}>
            {item.rating || 4.5}
          </Text>
          <Text style={[styles.shopDistance, { color: theme.colors.textSecondary }]}>
            • {item.distance || 0.5}km
          </Text>
        </View>
        <Text style={[styles.shopSpecialties, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {item.specialties?.join(', ') || 'Various products'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View>
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <View>
          <Text style={[styles.welcomeText, { color: theme.colors.text }]}>
            Good morning, {user?.name?.split(' ')[0] || 'Guest'}!
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            What are you looking for today?
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.cartButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('Cart')}
        >
          <ShoppingBag size={24} color="#FFFFFF" />
          {showCartBadge && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color={theme.colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder="Search fresh items..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.filterButton} onPress={() => navigation.navigate('Filters')}>
          <Filter size={20} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      <Card style={styles.statsCard}>
        <View style={styles.statItem}>
          <Package size={24} color={theme.colors.primary} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {products.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Products
          </Text>
        </View>
        <View style={styles.statItem}>
          <Award size={24} color={theme.colors.success} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            {shops.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Shops
          </Text>
        </View>
        <View style={styles.statItem}>
          <Clock size={24} color={theme.colors.warning} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            15-30 min
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Delivery
          </Text>
        </View>
        <View style={styles.statItem}>
          <TrendingUp size={24} color={theme.colors.info} />
          <Text style={[styles.statValue, { color: theme.colors.text }]}>
            4.8
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Rating
          </Text>
        </View>
      </Card>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Featured Products
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Featured')}>
              <ChevronRight size={20} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={featuredProducts}
            renderItem={renderFeaturedProduct}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredList}
          />
        </View>
      )}

      {/* Categories */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Categories
        </Text>
        <FlatList
          data={['All', ...PRODUCT_CATEGORIES.slice(0, 8)]}
          renderItem={renderCategoryButton}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Nearby Shops */}
      {nearbyShops.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Nearby Shops
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Shops')}>
              <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>
                See All
              </Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={nearbyShops}
            renderItem={renderShopCard}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.shopsList}
          />
        </View>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Spaza Nexus" showBack={false} />
        <Loading.FullScreen visible={true} text="Loading products..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Spaza Nexus" showBack={false} showNotifications />
      
      <FlatList
        data={filteredProducts}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        ListHeaderComponent={renderHeader}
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
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Package size={64} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
              No products found
            </Text>
            <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
              {searchQuery 
                ? `No results for "${searchQuery}"`
                : 'No products available at the moment'}
            </Text>
            <Button
              title="Browse Categories"
              onPress={() => setActiveCategory('All')}
              variant="outline"
              style={styles.emptyStateButton}
            />
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  welcomeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  cartButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
  },
  filterButton: {
    padding: 8,
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    marginBottom: 24,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  section: {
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
  featuredList: {
    gap: 16,
  },
  featuredCard: {
    width: width * 0.7,
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    marginRight: 16,
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#F97316',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
    gap: 4,
  },
  featuredBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  featuredInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  featuredPrice: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  categoriesList: {
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  activeCategory: {
    backgroundColor: '#F97316',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  shopsList: {
    gap: 16,
  },
  shopCard: {
    width: 160,
    marginRight: 16,
  },
  shopImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 12,
  },
  shopInfo: {
    flex: 1,
  },
  shopName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  shopRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  shopRatingText: {
    fontSize: 12,
  },
  shopDistance: {
    fontSize: 12,
  },
  shopSpecialties: {
    fontSize: 12,
  },
  productCard: {
    flex: 1,
    margin: 8,
    maxWidth: (width - 48) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  productImageContainer: {
    position: 'relative',
    height: 120,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productRating: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 2,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '700',
  },
  lowStockBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  lowStockText: {
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '700',
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  productShop: {
    fontSize: 12,
    marginBottom: 12,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  productPrice: {
    fontSize: 18,
    fontWeight: '800',
  },
  productStock: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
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

export default HomeScreen;