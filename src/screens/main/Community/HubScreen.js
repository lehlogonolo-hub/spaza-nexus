import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { useTheme } from '../../../config/theme';
import { useAuth } from '../../../hooks/useAuth';
import { useFirestore } from '../../../hooks/useFirestore';
import Header from '../../../components/layout/Header';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loading from '../../../components/common/Loading';
import {
  Megaphone,
  Briefcase,
  Tag,
  PlusCircle,
  Smartphone,
  Zap,
  Users,
  MapPin,
  Calendar,
  Clock,
  MessageCircle,
  ThumbsUp,
  Share2,
  Filter,
  Search,
} from 'lucide-react-native';
import { formatters } from '../../../utils/formatters';
import { NOTICE_TYPES } from '../../../config/constants';

const HubScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showServices, setShowServices] = useState(true);

  const { 
    data: notices, 
    loading, 
    error, 
    refresh,
    addDocument,
    deleteDocument,
  } = useFirestore('notices', {
    orderBy: [{ field: 'createdAt', direction: 'desc' }],
    limit: 20,
  });

  const filters = [
    { id: 'all', label: 'All', icon: Megaphone },
    { id: 'announcement', label: 'Announcements', icon: Megaphone },
    { id: 'job', label: 'Jobs', icon: Briefcase },
    { id: 'ad', label: 'Ads', icon: Tag },
  ];

  const services = [
    { id: 'electricity', label: 'Electricity', icon: Zap, color: '#F59E0B' },
    { id: 'airtime', label: 'Airtime', icon: Smartphone, color: '#3B82F6' },
    { id: 'stokvel', label: 'Stokvels', icon: Users, color: '#8B5CF6' },
    { id: 'water', label: 'Water Tokens', icon: Zap, color: '#06B6D4' },
    { id: 'transport', label: 'Transport', icon: MapPin, color: '#10B981' },
    { id: 'events', label: 'Events', icon: Calendar, color: '#EC4899' },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleAddNotice = () => {
    navigation.navigate('AddNotice');
  };

  const handleNoticePress = (notice) => {
    Alert.alert(
      notice.title,
      notice.content,
      [
        { text: 'Close', style: 'cancel' },
        { text: 'Contact', style: 'default', onPress: () => handleContact(notice) },
        { text: 'Share', style: 'default', onPress: () => handleShare(notice) },
      ]
    );
  };

  const handleContact = (notice) => {
    // In a real app, this would open contact options
    Alert.alert('Contact', `Would you like to contact ${notice.author}?`);
  };

  const handleShare = (notice) => {
    // In a real app, this would use the Share API
    Alert.alert('Share', 'Share this notice with others');
  };

  const handleServicePress = (service) => {
    switch (service.id) {
      case 'electricity':
        navigation.navigate('Electricity');
        break;
      case 'airtime':
        navigation.navigate('Airtime');
        break;
      case 'stokvel':
        navigation.navigate('Stokvels');
        break;
      default:
        Alert.alert(service.label, 'Service coming soon!');
    }
  };

  const handleDeleteNotice = async (noticeId) => {
    Alert.alert(
      'Delete Notice',
      'Are you sure you want to delete this notice?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDocument(noticeId);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete notice');
            }
          },
        },
      ]
    );
  };

  const getFilteredNotices = () => {
    if (activeFilter === 'all') return notices;
    return notices.filter(notice => notice.type === activeFilter);
  };

  const getTypeColor = (type) => {
    switch (type) {
      case NOTICE_TYPES.ANNOUNCEMENT:
        return theme.colors.primary;
      case NOTICE_TYPES.JOB:
        return theme.colors.success;
      case NOTICE_TYPES.AD:
        return theme.colors.warning;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case NOTICE_TYPES.ANNOUNCEMENT:
        return Megaphone;
      case NOTICE_TYPES.JOB:
        return Briefcase;
      case NOTICE_TYPES.AD:
        return Tag;
      default:
        return Megaphone;
    }
  };

  const renderServiceCard = ({ item }) => (
    <TouchableOpacity
      style={styles.serviceCard}
      onPress={() => handleServicePress(item)}
      activeOpacity={0.7}
    >
      <View style={[styles.serviceIcon, { backgroundColor: item.color + '20' }]}>
        <item.icon size={24} color={item.color} />
      </View>
      <Text style={[styles.serviceLabel, { color: theme.colors.text }]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  const renderNoticeCard = ({ item }) => {
    const TypeIcon = getTypeIcon(item.type);
    const typeColor = getTypeColor(item.type);

    return (
      <Card
        style={styles.noticeCard}
        onPress={() => handleNoticePress(item)}
        elevation="sm"
      >
        <View style={styles.noticeHeader}>
          <View style={styles.noticeType}>
            <TypeIcon size={16} color={typeColor} />
            <Text style={[styles.noticeTypeText, { color: typeColor }]}>
              {item.type}
            </Text>
          </View>
          <Text style={[styles.noticeDate, { color: theme.colors.textSecondary }]}>
            {formatters.date.format(item.createdAt?.toDate(), 'relative')}
          </Text>
        </View>

        <Text style={[styles.noticeTitle, { color: theme.colors.text }]}>
          {item.title}
        </Text>
        <Text style={[styles.noticeContent, { color: theme.colors.textSecondary }]}>
          {item.content}
        </Text>

        <View style={styles.noticeFooter}>
          <View style={styles.noticeAuthor}>
            <Users size={14} color={theme.colors.textSecondary} />
            <Text style={[styles.noticeAuthorText, { color: theme.colors.textSecondary }]}>
              {item.author}
            </Text>
          </View>

          <View style={styles.noticeActions}>
            <TouchableOpacity style={styles.noticeAction}>
              <ThumbsUp size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.noticeActionText, { color: theme.colors.textSecondary }]}>
                {item.likes || 0}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.noticeAction}
              onPress={() => handleShare(item)}
            >
              <Share2 size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>

            {item.userId === user?.id && (
              <TouchableOpacity
                style={[styles.noticeAction, styles.deleteAction]}
                onPress={() => handleDeleteNotice(item.id)}
              >
                <Text style={[styles.deleteText, { color: theme.colors.danger }]}>
                  Delete
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const renderHeader = () => (
    <View>
      {/* Quick Services */}
      {showServices && (
        <View style={styles.servicesSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Quick Services
            </Text>
            <TouchableOpacity onPress={() => setShowServices(!showServices)}>
              <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>
                {showServices ? 'Hide' : 'Show'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={services}
            renderItem={renderServiceCard}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.servicesList}
          />
        </View>
      )}

      {/* Promo Banner */}
      <Card style={[styles.promoBanner, { backgroundColor: theme.colors.primary }]}>
        <View style={styles.promoContent}>
          <View>
            <Text style={styles.promoTitle}>Home Baker?</Text>
            <Text style={styles.promoSubtitle}>
              List your home-made goods for collection at the nearest Spaza shop!
            </Text>
            <Button
              title="Get Started"
              variant="secondary"
              size="small"
              style={styles.promoButton}
              textStyle={styles.promoButtonText}
              onPress={() => navigation.navigate('AddProduct')}
            />
          </View>
          <View style={styles.promoIcon}>
            <Tag size={48} color="#FFFFFF" />
          </View>
        </View>
      </Card>

      {/* Filters */}
      <View style={styles.filtersSection}>
        <FlatList
          data={filters}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterButton,
                activeFilter === item.id && styles.filterButtonActive,
                activeFilter === item.id && { borderColor: theme.colors.primary },
              ]}
              onPress={() => setActiveFilter(item.id)}
            >
              <item.icon
                size={16}
                color={activeFilter === item.id ? theme.colors.primary : theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.filterText,
                  { color: activeFilter === item.id ? theme.colors.primary : theme.colors.textSecondary },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
        />
      </View>

      {/* Notices Header */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Community Noticeboard
        </Text>
        <TouchableOpacity onPress={handleAddNotice} style={styles.addButton}>
          <PlusCircle size={20} color={theme.colors.primary} />
          <Text style={[styles.addButtonText, { color: theme.colors.primary }]}>
            Post
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="Community Hub" showBack={false} showNotifications />
        <Loading.FullScreen visible={true} text="Loading community updates..." />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Community Hub" showBack={false} showNotifications />
      
      <FlatList
        data={getFilteredNotices()}
        renderItem={renderNoticeCard}
        keyExtractor={(item) => item.id}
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
            <Megaphone size={64} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyStateTitle, { color: theme.colors.text }]}>
              No notices yet
            </Text>
            <Text style={[styles.emptyStateText, { color: theme.colors.textSecondary }]}>
              Be the first to post in your community!
            </Text>
            <Button
              title="Post a Notice"
              icon={PlusCircle}
              onPress={handleAddNotice}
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
  servicesSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  servicesList: {
    gap: 12,
  },
  serviceCard: {
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    marginRight: 12,
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  serviceLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  promoBanner: {
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  promoContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  promoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  promoSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 16,
    maxWidth: '80%',
  },
  promoButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  promoButtonText: {
    color: '#F97316',
  },
  promoIcon: {
    opacity: 0.8,
  },
  filtersSection: {
    marginBottom: 24,
  },
  filtersList: {
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  noticeCard: {
    marginBottom: 16,
    padding: 16,
  },
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  noticeType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noticeTypeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  noticeDate: {
    fontSize: 12,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  noticeContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  noticeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noticeAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noticeAuthorText: {
    fontSize: 12,
  },
  noticeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noticeAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  noticeActionText: {
    fontSize: 12,
  },
  deleteAction: {
    marginLeft: 8,
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 48,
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

export default HubScreen;