import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { ArrowLeft, Bell, UserCheck, XCircle, DollarSign, AlertTriangle, Users, TrendingUp, Clock, Settings, MessageSquare } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

interface AdminNotificationsScreenProps {
  onBack: () => void;
}

type RootStackParamList = {
  AdminPhysiotherapists: undefined;
  AdminCancellations: undefined;
  AdminPayments: undefined;
  AdminUsers: undefined;
  AdminSettings: undefined;
  AdminSupportQueries: undefined;
  // Add other routes as needed
};

interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  relatedEntityId?: string;
  data?: any;
}

import { API_URL, TOKEN_KEY } from '../config/api';

export default function AdminNotificationsScreen({ onBack }: AdminNotificationsScreenProps) {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(`${API_URL}/notifications?limit=50`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (data.success) {
        setNotifications(data.data);
      } else {
        console.error('Failed to fetch notifications:', data.message);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      // Optimistic update
      setNotifications(prev => prev.map(n => 
        n._id === id ? { ...n, isRead: true } : n
      ));

      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) return;

      await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('Error marking as read:', error);
      // Revert on error could be implemented here
    }
  };

  const markAllAsRead = async () => {
    try {
      // Optimistic update
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));

      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) return;

      await fetch(`${API_URL}/notifications/read-all`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      Alert.alert('Success', 'All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = (id: string) => {
    // Implement delete if API supports it, for now just local remove or ignore
    setNotifications(notifications.filter(n => n._id !== id));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'application': return { icon: UserCheck, color: '#2563EB' };
      case 'cancellation': return { icon: XCircle, color: '#ea580c' };
      case 'payment': return { icon: DollarSign, color: '#16a34a' }; // Changed to green for money
      case 'alert': return { icon: AlertTriangle, color: '#dc2626' };
      case 'users': return { icon: Users, color: '#9333ea' };
      case 'trending': return { icon: TrendingUp, color: '#16a34a' };
      case 'system': return { icon: Settings, color: '#64748B' };
      default: return { icon: Bell, color: '#64748B' };
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const renderPriorityBadge = (priority?: string) => {
    if (!priority) return null;
    
    let badgeStyle = styles.priorityBadgeLow;
    let textStyle = styles.priorityTextLow;

    if (priority === 'high') {
      badgeStyle = styles.priorityBadgeHigh;
      textStyle = styles.priorityTextHigh;
    } else if (priority === 'medium') {
      badgeStyle = styles.priorityBadgeMedium;
      textStyle = styles.priorityTextMedium;
    }

    return (
      <View style={[styles.priorityBadge, badgeStyle]}>
        <Text style={[styles.priorityText, textStyle]}>
          {priority.toUpperCase()}
        </Text>
      </View>
    );
  };

  const handleNotificationPress = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }

    switch (notification.type) {
      case 'application':
        navigation.navigate('AdminPhysiotherapists');
        break;
      case 'cancellation':
        navigation.navigate('AdminCancellations');
        break;
      case 'payment':
        navigation.navigate('AdminPayments');
        break;
      case 'user':
        navigation.navigate('AdminUsers');
        break;
      case 'support':
        navigation.navigate('AdminSupportQueries');
        break;
      default:
        break;
    }
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => !n.isRead);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  // const highPriorityCount = notifications.filter(n => !n.isRead && n.priority === 'high').length; 
  // Backend might not return priority, so we can skip this or derive it. For now, let's skip showing high priority count in header to avoid errors if field is missing.

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={onBack}
            style={styles.backButton}
          >
            <ArrowLeft size={20} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtitle}>
              {unreadCount} unread
            </Text>
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead}>
              <Text style={styles.markAllReadText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            onPress={() => setFilter('all')}
            style={[styles.tab, filter === 'all' ? styles.tabActive : styles.tabInactive]}
          >
            <Text style={[styles.tabText, filter === 'all' ? styles.tabTextActive : styles.tabTextInactive]}>
              All ({notifications.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('unread')}
            style={[styles.tab, filter === 'unread' ? styles.tabActive : styles.tabInactive]}
          >
            <Text style={[styles.tabText, filter === 'unread' ? styles.tabTextActive : styles.tabTextInactive]}>
              Unread ({unreadCount})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Notifications List */}
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Bell size={32} color="#94A3B8" />
            </View>
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptySubtitle}>You're all caught up!</Text>
          </View>
        ) : (
          filteredNotifications.map((notification) => {
            const { icon: IconComponent, color } = getNotificationIcon(notification.type);
            const priority = notification.data?.priority; // Assuming priority might be in data object
            
            return (
              <TouchableOpacity
                key={notification._id}
                onPress={() => handleNotificationPress(notification)}
                activeOpacity={0.7}
                style={[
                  styles.notificationCard,
                  notification.isRead 
                    ? styles.notificationRead 
                    : priority === 'high'
                      ? styles.notificationHigh
                      : styles.notificationUnread
                ]}
              >
                <View style={styles.notificationContent}>
                  <View style={[
                    styles.iconBox,
                    notification.isRead ? styles.iconBoxRead : styles.iconBoxUnread
                  ]}>
                    <IconComponent size={18} color={color} />
                  </View>
                  
                  <View style={styles.textContainer}>
                    <View style={styles.cardHeader}>
                      <View style={styles.titleContainer}>
                        <Text style={styles.cardTitle}>{notification.title}</Text>
                        {renderPriorityBadge(priority)}
                      </View>
                      {!notification.isRead && (
                        <View style={styles.unreadDot} />
                      )}
                    </View>
                    <Text style={styles.cardMessage} numberOfLines={2}>
                      {notification.message}
                    </Text>
                    <View style={styles.cardFooter}>
                      <View style={styles.timeContainer}>
                        <Clock size={12} color="#94A3B8" />
                        <Text style={styles.timeText}>{formatTime(notification.createdAt)}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => deleteNotification(notification._id)}
                      >
                        <Text style={styles.deleteText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  markAllReadText: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '500',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: '#2563EB',
  },
  tabInactive: {
    backgroundColor: '#F1F5F9',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabTextInactive: {
    color: '#64748B',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 96,
    gap: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  notificationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  notificationRead: {
    borderColor: '#F1F5F9',
  },
  notificationHigh: {
    borderColor: '#fca5a5',
    backgroundColor: 'rgba(254, 242, 242, 0.3)', // red-50/30
  },
  notificationUnread: {
    borderColor: '#2563EB',
    backgroundColor: 'rgba(239, 246, 255, 0.3)', // blue-50/30
  },
  notificationContent: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxRead: {
    backgroundColor: '#F1F5F9',
  },
  iconBoxUnread: {
    backgroundColor: '#dbeafe', // blue-100
  },
  textContainer: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563EB',
    marginTop: 4,
  },
  cardMessage: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  deleteText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '500',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  priorityBadgeHigh: {
    backgroundColor: '#fee2e2',
  },
  priorityBadgeMedium: {
    backgroundColor: '#ffedd5',
  },
  priorityBadgeLow: {
    backgroundColor: '#F1F5F9',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '500',
  },
  priorityTextHigh: {
    color: '#b91c1c',
  },
  priorityTextMedium: {
    color: '#c2410c',
  },
  priorityTextLow: {
    color: '#374151',
  },
});
