import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, MessageSquare, User, Mail, Clock, CheckCircle, AlertCircle, X, Check } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../theme';
import { API_URL } from '../config/api';

interface SupportQuery {
  _id: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'pending' | 'resolved';
}

interface AdminSupportQueriesScreenProps {
  onBack: () => void;
}

export default function AdminSupportQueriesScreen({ onBack }: AdminSupportQueriesScreenProps) {
  const [queries, setQueries] = useState<SupportQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');
  const [selectedQuery, setSelectedQuery] = useState<SupportQuery | null>(null);
  const [showResolveModal, setShowResolveModal] = useState(false);

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/support`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok) {
        setQueries(data.data || []);
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch queries');
      }
    } catch (error) {
      console.error('Error fetching queries:', error);
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async () => {
    if (!selectedQuery) return;
    try {
      const token = await AsyncStorage.getItem('authToken');
      const response = await fetch(`${API_URL}/support/${selectedQuery._id}/resolve`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        setQueries(prev => prev.map(q => q._id === selectedQuery._id ? { ...q, status: 'resolved' } : q));
        setShowResolveModal(false);
        setSelectedQuery(null);
        Alert.alert('Success', 'Query marked as resolved');
      } else {
        Alert.alert('Error', 'Failed to resolve query');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const filteredQueries = queries.filter(query => {
    if (filter === 'all') return true;
    return query.status === filter;
  });

  const pendingCount = queries.filter(q => q.status === 'pending').length;
  const resolvedCount = queries.filter(q => q.status === 'resolved').length;

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>Support Queries</Text>
            <Text style={styles.headerSubtitle}>Manage user support requests</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <TouchableOpacity
            onPress={() => setFilter('all')}
            style={[styles.filterTab, filter === 'all' ? styles.filterTabActive : styles.filterTabInactive]}
          >
            <Text style={[styles.filterTabText, filter === 'all' ? styles.filterTabTextActive : styles.filterTabTextInactive]}>
              All ({queries.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('pending')}
            style={[styles.filterTab, filter === 'pending' ? styles.filterTabActive : styles.filterTabInactive]}
          >
            <Text style={[styles.filterTabText, filter === 'pending' ? styles.filterTabTextActive : styles.filterTabTextInactive]}>
              Pending ({pendingCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilter('resolved')}
            style={[styles.filterTab, filter === 'resolved' ? styles.filterTabActive : styles.filterTabInactive]}
          >
            <Text style={[styles.filterTabText, filter === 'resolved' ? styles.filterTabTextActive : styles.filterTabTextInactive]}>
              Resolved ({resolvedCount})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Queries List */}
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {filteredQueries.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <MessageSquare size={28} color={theme.colors.text.secondary} />
            </View>
            <Text style={styles.emptyStateTitle}>No Queries Found</Text>
            <Text style={styles.emptyStateSubtitle}>
              {filter === 'all' ? 'No support queries submitted yet' : `No ${filter} queries`}
            </Text>
          </View>
        ) : (
          <View style={styles.queriesList}>
            {filteredQueries.map((query) => (
              <View 
                key={query._id}
                style={styles.queryCard}
              >
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.userInfo}>
                    <View style={styles.userAvatar}>
                      <User size={20} color={theme.colors.text.white} />
                    </View>
                    <View style={styles.userDetails}>
                      <Text style={styles.userName}>{query.userName}</Text>
                      <View style={styles.userEmailRow}>
                        <Mail size={12} color={theme.colors.text.secondary} />
                        <Text style={styles.userEmail}>{query.userEmail}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.statusContainer}>
                    <View style={[
                      styles.statusBadge,
                      query.status === 'pending' ? styles.statusBadgePending : styles.statusBadgeResolved
                    ]}>
                      <Text style={[
                        styles.statusText,
                        query.status === 'pending' ? styles.statusTextPending : styles.statusTextResolved
                      ]}>
                        {query.status === 'pending' ? 'Pending' : 'Resolved'}
                      </Text>
                    </View>
                    <View style={styles.timestampRow}>
                      <Clock size={10} color={theme.colors.text.tertiary} />
                      <Text style={styles.timestampText}>{formatTimestamp(query.createdAt)}</Text>
                    </View>
                  </View>
                </View>

                {/* Subject */}
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionLabel}>Subject:</Text>
                  <Text style={styles.sectionValue}>{query.subject}</Text>
                </View>

                {/* Message */}
                <View style={styles.messageSection}>
                  <Text style={styles.sectionLabel}>Message:</Text>
                  <Text style={styles.messageText}>{query.message}</Text>
                </View>

                {/* Actions */}
                {query.status === 'pending' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      onPress={() => {
                        setSelectedQuery(query);
                        setShowResolveModal(true);
                      }}
                      style={styles.resolveButton}
                    >
                      <CheckCircle size={14} color={theme.colors.text.white} />
                      <Text style={styles.resolveButtonText}>Mark as Resolved</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        // In a real app, this would open a reply modal or navigate to a chat
                        Alert.alert('Reply', `Replying to ${query.userEmail}`);
                      }}
                      style={styles.replyButton}
                    >
                      <Mail size={14} color={theme.colors.text.white} />
                      <Text style={styles.replyButtonText}>Send Reply</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Resolve Query Modal */}
      <Modal
        visible={showResolveModal && selectedQuery !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowResolveModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <CheckCircle size={24} color={theme.colors.success} />
              </View>
              <View>
                <Text style={styles.modalTitle}>Resolve Query</Text>
                <Text style={styles.modalSubtitle}>Mark this query as resolved</Text>
              </View>
            </View>

            <View style={styles.modalDetails}>
              <Text style={styles.modalDetailText}>
                From: <Text style={styles.modalDetailValue}>{selectedQuery?.userName}</Text>
              </Text>
              <Text style={styles.modalDetailText}>
                Subject: <Text style={styles.modalDetailValue}>{selectedQuery?.subject}</Text>
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => {
                  setShowResolveModal(false);
                  setSelectedQuery(null);
                }}
                style={styles.modalCancelButton}
              >
                <X size={16} color={theme.colors.text.primary} />
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleResolve}
                style={styles.modalConfirmButton}
              >
                <Check size={16} color={theme.colors.text.white} />
                <Text style={styles.modalConfirmButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: theme.colors.background,
  },
  headerTexts: {
    flex: 1,
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: theme.colors.warning, // orange-600
  },
  filterTabInactive: {
    backgroundColor: theme.colors.background,
  },
  filterTabText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
  },
  filterTabTextActive: {
    color: theme.colors.text.white,
  },
  filterTabTextInactive: {
    color: theme.colors.text.secondary,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    paddingBottom: 96,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    backgroundColor: theme.colors.background,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  emptyStateTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  emptyStateSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  queriesList: {
    gap: theme.spacing.sm,
  },
  queryCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  userInfo: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    flex: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    backgroundColor: theme.colors.warning, // orange-600
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  userEmailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  userEmail: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  statusContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
  },
  statusBadgePending: {
    backgroundColor: theme.colors.warningLight, // orange-100
  },
  statusBadgeResolved: {
    backgroundColor: theme.colors.successLight, // green-100
  },
  statusText: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: '500',
  },
  statusTextPending: {
    color: theme.colors.warningDark, // orange-700
  },
  statusTextResolved: {
    color: theme.colors.successDark, // green-700
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timestampText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.tertiary,
  },
  sectionRow: {
    marginBottom: theme.spacing.xs,
  },
  sectionLabel: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  sectionValue: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  messageSection: {
    marginBottom: theme.spacing.sm,
  },
  messageText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
  },
  resolveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: theme.colors.success,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
  },
  resolveButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
    color: theme.colors.text.white,
  },
  replyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: theme.colors.warning,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
  },
  replyButtonText: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
    color: theme.colors.text.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: 24,
    width: '100%',
    maxWidth: 350,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  modalIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.successLight,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  modalSubtitle: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  modalDetails: {
    marginBottom: theme.spacing.md,
  },
  modalDetailText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xs,
  },
  modalDetailValue: {
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  modalCancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: theme.colors.background,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.md,
  },
  modalCancelButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  modalConfirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: theme.colors.success,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.md,
  },
  modalConfirmButtonText: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
    color: theme.colors.text.white,
  },
});
