import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { ArrowLeft, Search, MoreVertical, Mail, Phone, Trash2 } from 'lucide-react-native';
import { theme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, TOKEN_KEY } from '../config/api';

interface AdminUsersScreenProps {
  onBack: () => void;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  joinDate: string;
  sessions: number;
}

export default function AdminUsersScreen({ onBack }: AdminUsersScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) return;

      const response = await fetch(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (response.ok) {
        // Transform data to match UI
        const formattedUsers = data
          .filter((user: any) => user.role === 'patient')
          .map((user: any) => ({
            id: user._id,
            name: user.name || 'Unknown',
            email: user.email || '',
            phone: user.phone || 'N/A',
            role: 'Patient',
            joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A',
            sessions: 0 // Placeholder as we don't have this in user model yet
          }));
        setUsers(formattedUsers);
      } else {
        Alert.alert('Error', 'Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      Alert.alert('Error', 'An error occurred while fetching users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleViewDetails = (user: User) => {
    Alert.alert(
      `Viewing details for ${user.name}`,
      `Email: ${user.email}\nPhone: ${user.phone}\nRole: ${user.role}\nJoined: ${user.joinDate}\nTotal Sessions: ${user.sessions}`,
      [{ text: 'OK' }]
    );
  };

  const handleDelete = async (user: User) => {
    Alert.alert(
      'Delete Profile?',
      `Are you sure you want to permanently delete the profile for ${user.name}?\n\nThis action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem(TOKEN_KEY);
              const response = await fetch(`${API_URL}/admin/users/${user.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
              });

              if (!response.ok) throw new Error('Failed to delete');

              setUsers(users.filter(u => u.id !== user.id));
              Alert.alert('Success', 'Profile deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete profile');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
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
            <ArrowLeft size={20} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Patient Management</Text>
            <Text style={styles.headerSubtitle}>{users.length} total patients</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={18} color={theme.colors.text.tertiary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search patients..."
            placeholderTextColor={theme.colors.text.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Info Note */}
        <View style={styles.infoNote}>
          <Text style={styles.infoNoteText}>
            <Text style={styles.infoNoteBold}>ℹ️ Automatic Registration: </Text>
            Users are automatically added when they register through the app. All new users receive an activation email with their login credentials.
          </Text>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValueBlue}>{users.length}</Text>
            <Text style={styles.statLabel}>Total Patients</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValueGreen}>{users.length}</Text>
            <Text style={styles.statLabel}>Active Patients</Text>
          </View>
        </View>

        {/* User List */}
        <View style={styles.userList}>
          {filteredUsers.map((user) => (
            <View key={user.id} style={styles.userCard}>
              <View style={styles.userCardHeader}>
                <View style={styles.userInfo}>
                  <View style={styles.userNameRow}>
                    <Text style={styles.userName}>{user.name}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <Mail size={12} color={theme.colors.text.secondary} />
                    <Text style={styles.contactText}>{user.email}</Text>
                  </View>
                  <View style={styles.contactRow}>
                    <Phone size={12} color={theme.colors.text.secondary} />
                    <Text style={styles.contactText}>{user.phone}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedUser(selectedUser === user.id ? null : user.id)}
                  style={styles.moreButton}
                >
                  <MoreVertical size={18} color={theme.colors.text.secondary} />
                </TouchableOpacity>
              </View>

              <View style={styles.userStats}>
                <Text style={styles.userStatsText}>Joined: {user.joinDate}</Text>
                <Text style={styles.userStatsText}>•</Text>
                <Text style={styles.userStatsText}>{user.sessions} sessions</Text>
              </View>

              {selectedUser === user.id && (
                <View style={styles.expandedContent}>
                  <TouchableOpacity
                    onPress={() => handleViewDetails(user)}
                    style={styles.viewDetailsButton}
                  >
                    <Text style={styles.viewDetailsButtonText}>View Full Details</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDelete(user)}
                    style={styles.deleteButton}
                  >
                    <Trash2 size={16} color={theme.colors.danger} />
                    <Text style={styles.deleteButtonText}>Delete Profile</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.divider,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'transparent',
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
  searchContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    width: '100%',
    paddingLeft: 40,
    paddingRight: 16,
    paddingVertical: 10,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: 96, // pb-24
    gap: theme.spacing.sm, // space-y-3
  },
  infoNote: {
    backgroundColor: '#EFF6FF', // bg-blue-50
    borderWidth: 1,
    borderColor: '#BFDBFE', // border-blue-200
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
  },
  infoNoteText: {
    fontSize: theme.typography.fontSizes.sm,
    color: '#1E3A8A', // text-blue-900
    lineHeight: 18,
  },
  infoNoteBold: {
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border, // border-gray-100
    alignItems: 'center',
  },
  statValueBlue: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: '600',
    color: theme.colors.primary, // text-blue-600 (actually #2563EB matches)
    marginBottom: 2,
  },
  statValueGreen: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: '600',
    color: theme.colors.success, // text-green-600
    marginBottom: 2,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  userList: {
    gap: theme.spacing.xs,
  },
  userCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider, // border-gray-100
  },
  userCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  userInfo: {
    flex: 1,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: theme.spacing.xs,
  },
  userName: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: 4,
  },
  contactText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  moreButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  userStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    marginBottom: 0, // mb-3 in original, but logic changes if expanded
  },
  userStatsText: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  expandedContent: {
    marginTop: theme.spacing.sm, // pt-3
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.divider,
  },
  viewDetailsButton: {
    width: '100%',
    paddingVertical: 10,
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
    alignItems: 'center',
  },
  viewDetailsButtonText: {
    color: theme.colors.text.white,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
  },
  deleteButton: {
    width: '100%',
    paddingVertical: 10,
    backgroundColor: theme.colors.dangerLight,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  deleteButtonText: {
    color: theme.colors.danger,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '600',
  },
});
