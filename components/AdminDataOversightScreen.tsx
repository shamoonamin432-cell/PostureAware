import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { ArrowLeft, Database, Shield, Lock, Eye, CheckCircle, AlertTriangle, Activity } from 'lucide-react-native';
import { theme } from '../theme';

interface AdminDataOversightScreenProps {
  onBack: () => void;
}

export default function AdminDataOversightScreen({ onBack }: AdminDataOversightScreenProps) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={onBack}
            style={styles.backButton}
          >
            <ArrowLeft size={20} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Data Oversight</Text>
            <Text style={styles.headerSubtitle}>Privacy compliance and data security monitoring</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* System Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.statusLabelContainer}>
              <View style={styles.pulseDot} />
              <Text style={styles.statusLabel}>Data Security Status</Text>
            </View>
            <CheckCircle size={20} color={theme.colors.text.white} />
          </View>
          <Text style={styles.statusTitle}>All Systems Compliant</Text>
          <Text style={styles.statusSubtitle}>Last audit: 24 hours ago</Text>
        </View>

        {/* Privacy Compliance Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy Compliance</Text>
          <View style={styles.cardList}>
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <CheckCircle size={20} color={theme.colors.success} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>User Consent Management</Text>
                  <Text style={styles.cardDescription}>
                    All users have provided explicit consent for data collection and processing.
                  </Text>
                  <View style={styles.complianceBadge}>
                    <CheckCircle size={12} color={theme.colors.success} />
                    <Text style={styles.complianceText}>100% Compliance</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <CheckCircle size={20} color={theme.colors.success} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>Data Sharing Controls</Text>
                  <Text style={styles.cardDescription}>
                    User posture data is shared with physiotherapists only with explicit permission.
                  </Text>
                  <View style={styles.complianceBadge}>
                    <Lock size={12} color={theme.colors.success} />
                    <Text style={styles.complianceText}>Permission-Based Sharing Active</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <CheckCircle size={20} color={theme.colors.success} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.cardTitle}>Data Anonymization</Text>
                  <Text style={styles.cardDescription}>
                    All analytics and reports use anonymized data to protect user privacy.
                  </Text>
                  <View style={styles.complianceBadge}>
                    <Shield size={12} color={theme.colors.success} />
                    <Text style={styles.complianceText}>Anonymization Enabled</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Database Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Database Security (MongoDB)</Text>
          <View style={styles.securityCard}>
            <View style={styles.securityRow}>
              <View style={styles.securityLabelContainer}>
                <Lock size={16} color={theme.colors.success} />
                <Text style={styles.securityLabel}>Encryption at Rest</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.securityRow}>
              <View style={styles.securityLabelContainer}>
                <Lock size={16} color={theme.colors.success} />
                <Text style={styles.securityLabel}>Encryption in Transit</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>TLS 1.3</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.securityRow}>
              <View style={styles.securityLabelContainer}>
                <Database size={16} color={theme.colors.success} />
                <Text style={styles.securityLabel}>Automated Backups</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Daily</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.securityRow}>
              <View style={styles.securityLabelContainer}>
                <Shield size={16} color={theme.colors.success} />
                <Text style={styles.securityLabel}>Access Control</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Role-Based</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.securityRow}>
              <View style={styles.securityLabelContainer}>
                <Activity size={16} color={theme.colors.success} />
                <Text style={styles.securityLabel}>Audit Logging</Text>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>Enabled</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Access Control Compliance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Access Control Monitoring</Text>
          <View style={styles.cardList}>
            <View style={styles.card}>
              <View style={styles.accessHeader}>
                <Text style={styles.accessTitle}>Admin Access</Text>
                <View style={styles.warningBadge}>
                  <Text style={styles.warningBadgeText}>3 Active Sessions</Text>
                </View>
              </View>
              <Text style={styles.accessDescription}>
                Oversight only - no direct access to user health data
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.accessHeader}>
                <Text style={styles.accessTitle}>Physiotherapist Access</Text>
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>Permission-Based</Text>
                </View>
              </View>
              <Text style={styles.accessDescription}>
                Can only view data explicitly shared by patients
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.accessHeader}>
                <Text style={styles.accessTitle}>User Access</Text>
                <View style={styles.infoBadge}>
                  <Text style={styles.infoBadgeText}>Full Control</Text>
                </View>
              </View>
              <Text style={styles.accessDescription}>
                Users have complete control over their own data
              </Text>
            </View>
          </View>
        </View>

        {/* Data Protection Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Protection Metrics (Last 30 Days)</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValueGreen}>0</Text>
              <Text style={styles.statLabel}>Security Breaches</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statValueGreen}>0</Text>
              <Text style={styles.statLabel}>Privacy Violations</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statValueBlue}>127</Text>
              <Text style={styles.statLabel}>Access Requests</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={styles.statValueGreen}>100%</Text>
              <Text style={styles.statLabel}>Compliance Rate</Text>
            </View>
          </View>
        </View>

        {/* Compliance Note */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardContent}>
            <Shield size={16} color={theme.colors.info} style={styles.infoIcon} />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Data Protection Policy</Text>
              <Text style={styles.infoMessage}>
                This system ensures compliance with privacy regulations including GDPR and HIPAA. Admin access is restricted to oversight functions only - no direct access to sensitive user posture or health data is permitted.
              </Text>
            </View>
          </View>
        </View>

        {/* Warning Note */}
        <View style={styles.warningCard}>
          <View style={styles.warningCardContent}>
            <AlertTriangle size={16} color={theme.colors.warningDark} style={styles.warningIcon} />
            <View style={styles.warningTextContainer}>
              <Text style={styles.warningTitle}>Important Notice</Text>
              <Text style={styles.warningMessage}>
                Unauthorized access to user data may result in immediate termination and legal action. All access attempts are logged and monitored.
              </Text>
            </View>
          </View>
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
  },
  backButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: theme.colors.divider, // hover effect simulation
  },
  headerTitle: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.md,
    paddingBottom: 96,
    gap: theme.spacing.md,
  },
  statusCard: {
    backgroundColor: theme.colors.success, // Gradient approximation
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  statusLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  pulseDot: {
    width: 12,
    height: 12,
    backgroundColor: theme.colors.text.white,
    borderRadius: 6,
  },
  statusLabel: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '500',
    color: theme.colors.text.white,
  },
  statusTitle: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: 'bold',
    color: theme.colors.text.white,
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  section: {
    marginBottom: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  cardList: {
    gap: theme.spacing.sm,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: theme.colors.successLight,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: theme.typography.fontSizes.md,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },
  complianceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  complianceText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.success,
    fontWeight: '500',
  },
  securityCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  securityLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  securityLabel: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text.primary,
  },
  activeBadge: {
    backgroundColor: theme.colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  activeBadgeText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.successDark,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: theme.spacing.sm,
  },
  accessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  accessTitle: {
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  warningBadge: {
    backgroundColor: theme.colors.warningLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  warningBadgeText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.warningDark,
  },
  infoBadge: {
    backgroundColor: theme.colors.infoLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  infoBadgeText: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.info,
  },
  accessDescription: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.text.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  statBox: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.divider,
    width: '48%',
  },
  statValueGreen: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '600',
    color: theme.colors.success,
  },
  statValueBlue: {
    fontSize: theme.typography.fontSizes.xl,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  statLabel: {
    fontSize: theme.typography.fontSizes.xs,
    color: theme.colors.text.secondary,
  },
  infoCard: {
    backgroundColor: theme.colors.infoLight, // Using infoLight as approximation for #eef2ff
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.info, // Using info as approximation for #c7d2fe
  },
  infoCardContent: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  infoIcon: {
    marginTop: 2,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.infoDark, // Using infoDark
    fontWeight: '500',
    marginBottom: 4,
  },
  infoMessage: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.infoDark,
  },
  warningCard: {
    backgroundColor: theme.colors.warningLight,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.warning,
  },
  warningCardContent: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  warningIcon: {
    marginTop: 2,
  },
  warningTextContainer: {
    flex: 1,
  },
  warningTitle: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.warningDark,
    fontWeight: '500',
    marginBottom: 4,
  },
  warningMessage: {
    fontSize: theme.typography.fontSizes.sm,
    color: theme.colors.warningDark,
  },
});
