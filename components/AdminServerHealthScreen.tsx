import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { ArrowLeft, Server, Cpu, HardDrive, Activity, AlertTriangle, CheckCircle, TrendingUp, RefreshCw } from 'lucide-react-native';

interface AdminServerHealthScreenProps {
  onBack: () => void;
}

export default function AdminServerHealthScreen({ onBack }: AdminServerHealthScreenProps) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Success', 'Server metrics refreshed!');
    }, 1500);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <ArrowLeft size={24} color="#0F172A" />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>Server & Processor Health</Text>
            <Text style={styles.headerSubtitle}>Real-time infrastructure monitoring</Text>
          </View>
          <TouchableOpacity
            onPress={handleRefresh}
            style={styles.refreshButton}
            disabled={refreshing}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <RefreshCw size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Status Banner */}
        <View style={styles.statusBanner}>
          <View style={styles.statusBannerHeader}>
            <CheckCircle size={24} color="#FFFFFF" />
            <Text style={styles.statusBannerTitle}>All Systems Operational</Text>
          </View>
          <Text style={styles.statusBannerText}>Last check: 30 seconds ago</Text>
          <Text style={styles.statusBannerText}>Uptime: 99.98%</Text>
        </View>

        {/* Server Metrics Grid */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Cpu size={20} color="#2563EB" />
              <Text style={styles.metricCardTitle}>CPU Usage</Text>
            </View>
            <Text style={[styles.metricCardValue, { color: '#2563EB' }]}>68%</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: '68%', backgroundColor: '#2563EB' }]} />
            </View>
            <Text style={styles.metricCardFooter}>Normal load</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Activity size={20} color="#9333ea" />
              <Text style={styles.metricCardTitle}>Memory</Text>
            </View>
            <Text style={[styles.metricCardValue, { color: '#9333ea' }]}>54%</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: '54%', backgroundColor: '#9333ea' }]} />
            </View>
            <Text style={styles.metricCardFooter}>21.6 GB / 40 GB</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <HardDrive size={20} color="#16a34a" />
              <Text style={styles.metricCardTitle}>Disk Usage</Text>
            </View>
            <Text style={[styles.metricCardValue, { color: '#16a34a' }]}>42%</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: '42%', backgroundColor: '#16a34a' }]} />
            </View>
            <Text style={styles.metricCardFooter}>420 GB / 1 TB</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricCardHeader}>
              <Activity size={20} color="#ea580c" />
              <Text style={styles.metricCardTitle}>Network</Text>
            </View>
            <Text style={[styles.metricCardValue, { color: '#ea580c' }]}>127</Text>
            <Text style={styles.metricCardSubValue}>Mbps throughput</Text>
            <View style={styles.metricCardStatus}>
              <TrendingUp size={12} color="#16a34a" />
              <Text style={styles.metricCardStatusText}>Healthy</Text>
            </View>
          </View>
        </View>

        {/* Alert Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Alerts</Text>
          <View style={styles.alertsList}>
            <View style={[styles.alertCard, styles.bgYellow]}>
              <View style={styles.alertContent}>
                <AlertTriangle size={24} color="#ca8a04" style={styles.alertIcon} />
                <View style={styles.alertTexts}>
                  <Text style={styles.alertTitle}>High CPU Load Detected</Text>
                  <Text style={styles.alertMessage}>
                    Server-02 CPU utilization at 82%. Auto-scaling triggered.
                  </Text>
                  <Text style={styles.alertFooter}>Monitoring • Priority: Medium</Text>
                </View>
              </View>
            </View>

            <View style={[styles.alertCard, styles.bgBlue]}>
              <View style={styles.alertContent}>
                <CheckCircle size={24} color="#2563EB" style={styles.alertIcon} />
                <View style={styles.alertTexts}>
                  <Text style={styles.alertTitle}>Database Backup Completed</Text>
                  <Text style={styles.alertMessage}>
                    Last backup: 2 hours ago • Size: 2.4 GB • Status: Success
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Server List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Server Instances</Text>
          <View style={styles.serverList}>
            {[
              { name: 'Server-01 (Primary)', region: 'US-East', status: 'healthy', cpu: 45, memory: 62, uptime: '99.99%' },
              { name: 'Server-02 (Backup)', region: 'US-West', status: 'warning', cpu: 82, memory: 71, uptime: '99.95%' },
              { name: 'Server-03 (DB)', region: 'EU-Central', status: 'healthy', cpu: 38, memory: 54, uptime: '99.98%' },
              { name: 'Server-04 (Cache)', region: 'Asia-Pacific', status: 'healthy', cpu: 29, memory: 41, uptime: '100%' },
            ].map((server, idx) => (
              <View
                key={idx}
                style={[
                  styles.serverCard,
                  server.status === 'healthy' ? styles.borderGreen : styles.borderYellow
                ]}
              >
                <View style={styles.serverHeader}>
                  <View style={styles.serverInfo}>
                    <View style={styles.serverTitleRow}>
                      <Text style={styles.serverName}>{server.name}</Text>
                      {server.status === 'healthy' ? (
                        <View style={styles.serverStatusBadge}>
                          <View style={styles.statusDotGreen} />
                          <Text style={styles.statusTextGreen}>Healthy</Text>
                        </View>
                      ) : (
                        <View style={styles.serverStatusBadge}>
                          <AlertTriangle size={12} color="#ca8a04" />
                          <Text style={styles.statusTextYellow}>Warning</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.serverRegion}>{server.region} • Uptime: {server.uptime}</Text>
                  </View>
                  <Server size={20} color={server.status === 'healthy' ? '#16a34a' : '#ca8a04'} />
                </View>

                <View style={styles.serverMetrics}>
                  <View style={styles.serverMetricItem}>
                    <View style={styles.serverMetricHeader}>
                      <Text style={styles.serverMetricLabel}>CPU</Text>
                      <Text style={[styles.serverMetricValue, { color: server.cpu > 70 ? '#ca8a04' : '#0F172A' }]}>
                        {server.cpu}%
                      </Text>
                    </View>
                    <View style={styles.progressBarBgSmall}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${server.cpu}%`,
                            backgroundColor: server.cpu > 70 ? '#ca8a04' : '#2563EB'
                          }
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.serverMetricItem}>
                    <View style={styles.serverMetricHeader}>
                      <Text style={styles.serverMetricLabel}>Memory</Text>
                      <Text style={styles.serverMetricValue}>{server.memory}%</Text>
                    </View>
                    <View style={styles.progressBarBgSmall}>
                      <View
                        style={[
                          styles.progressBarFill,
                          { width: `${server.memory}%`, backgroundColor: '#9333ea' }
                        ]}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    onPress={() => Alert.alert('Logs', `Viewing logs for ${server.name}`)}
                    style={styles.logsButton}
                  >
                    <Text style={styles.logsButtonText}>View Logs</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => Alert.alert('Restart', `Restarting ${server.name}`)}
                    style={styles.restartButton}
                  >
                    <Text style={styles.restartButtonText}>Restart</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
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
  headerTexts: {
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
  refreshButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#2563EB',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 96,
  },
  statusBanner: {
    backgroundColor: '#16a34a', // green-600
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  statusBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statusBannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statusBannerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  metricCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  metricCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  metricCardValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  metricCardFooter: {
    fontSize: 11,
    color: '#64748B',
  },
  metricCardSubValue: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 8,
  },
  metricCardStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricCardStatusText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#16a34a',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  alertsList: {
    gap: 8,
  },
  alertCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  bgYellow: {
    backgroundColor: '#fefce8',
    borderColor: '#fde047',
  },
  bgBlue: {
    backgroundColor: '#eff6ff',
    borderColor: '#bfdbfe',
  },
  alertContent: {
    flexDirection: 'row',
    gap: 12,
  },
  alertIcon: {
    marginTop: 2,
  },
  alertTexts: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
  },
  alertFooter: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ca8a04',
  },
  serverList: {
    gap: 8,
  },
  serverCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  borderGreen: { borderColor: '#bbf7d0' },
  borderYellow: { borderColor: '#fde047' },
  serverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  serverInfo: {
    flex: 1,
  },
  serverTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  serverName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  serverStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDotGreen: {
    width: 8,
    height: 8,
    backgroundColor: '#22c55e',
    borderRadius: 4,
  },
  statusTextGreen: {
    fontSize: 11,
    fontWeight: '500',
    color: '#16a34a',
  },
  statusTextYellow: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ca8a04',
  },
  serverRegion: {
    fontSize: 11,
    color: '#64748B',
  },
  serverMetrics: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  serverMetricItem: {
    flex: 1,
  },
  serverMetricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  serverMetricLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  serverMetricValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  progressBarBgSmall: {
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  logsButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#2563EB',
    borderRadius: 8,
    alignItems: 'center',
  },
  logsButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  restartButton: {
    flex: 1,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    alignItems: 'center',
  },
  restartButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0F172A',
  },
});
