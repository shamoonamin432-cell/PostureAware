import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, ActivityIndicator, Alert, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Check, X, Crown, ShieldCheck, Lock, ChevronRight, CheckCircle, Calendar, Clock, CreditCard } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

// --- Types ---
export type MembershipType = 'none' | 'gold' | 'platinum';

interface MembershipPlansModalProps {
  visible: boolean;
  onClose: () => void;
  currentPlan: MembershipType;
  onSelectPlan: (plan: MembershipType) => void;
}

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  plan: 'gold' | 'platinum';
  onConfirm: () => void;
}

interface MembershipDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  plan: 'gold' | 'platinum';
  onCancelMembership: () => void;
}

// --- Membership Plans Modal ---
export const MembershipPlansModal = ({ visible, onClose, currentPlan, onSelectPlan }: MembershipPlansModalProps) => {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Membership Plans</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Basic Plan */}
          <View style={styles.planCard}>
            <View style={styles.planHeader}>
              <Text style={styles.planTitle}>Basic</Text>
              <Text style={styles.planPrice}>Free</Text>
            </View>
            <View style={styles.featureList}>
              <FeatureItem text="Basic posture analysis" />
              <FeatureItem text="Limited report history" />
            </View>
            <TouchableOpacity 
              style={[styles.actionButton, styles.outlineButton]}
              disabled={currentPlan === 'none'}
              onPress={() => onSelectPlan('none')}
            >
              <Text style={[styles.actionButtonText, { color: theme.colors.text.primary }]}>
                {currentPlan === 'none' ? 'Current Plan' : 'Downgrade'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Gold Plan */}
          <LinearGradient
            colors={['#FCD34D', '#F59E0B']}
            style={styles.planCard}
          >
            <View style={styles.planHeader}>
              <View style={styles.titleRow}>
                <Crown size={24} color="#FFF" />
                <Text style={[styles.planTitle, { color: '#FFF' }]}>Gold</Text>
              </View>
              <Text style={[styles.planPrice, { color: '#FFF' }]}>PKR 47,600<Text style={{fontSize: 14, fontWeight: 'normal'}}>/mo</Text></Text>
            </View>
            <View style={styles.featureList}>
              <FeatureItem text="10% discount on appointments" color="#FFF" />
              <FeatureItem text="2 Recurring appointments/mo" color="#FFF" />
              <FeatureItem text="Priority booking" color="#FFF" />
            </View>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#FFF' }]}
              disabled={currentPlan === 'gold'}
              onPress={() => onSelectPlan('gold')}
            >
              <Text style={[styles.actionButtonText, { color: '#F59E0B' }]}>
                {currentPlan === 'gold' ? 'Current Plan' : currentPlan === 'platinum' ? 'Downgrade' : 'Upgrade'}
              </Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Platinum Plan */}
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            style={styles.planCard}
          >
            <View style={styles.planHeader}>
              <View style={styles.titleRow}>
                <Crown size={24} color="#FFF" />
                <Text style={[styles.planTitle, { color: '#FFF' }]}>Platinum</Text>
              </View>
              <Text style={[styles.planPrice, { color: '#FFF' }]}>PKR 95,200<Text style={{fontSize: 14, fontWeight: 'normal'}}>/mo</Text></Text>
            </View>
            <View style={styles.featureList}>
              <FeatureItem text="20% discount on appointments" color="#FFF" />
              <FeatureItem text="4 Recurring appointments/mo" color="#FFF" />
              <FeatureItem text="Dedicated Physiotherapist" color="#FFF" />
              <FeatureItem text="24/7 Priority Support" color="#FFF" />
            </View>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#FFF' }]}
              disabled={currentPlan === 'platinum'}
              onPress={() => onSelectPlan('platinum')}
            >
              <Text style={[styles.actionButtonText, { color: '#FFA500' }]}>
                {currentPlan === 'platinum' ? 'Current Plan' : 'Upgrade'}
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </ScrollView>
      </View>
    </Modal>
  );
};

const FeatureItem = ({ text, color = theme.colors.text.secondary }: { text: string, color?: string }) => (
  <View style={styles.featureItem}>
    <Check size={16} color={color} />
    <Text style={[styles.featureText, { color }]}>{text}</Text>
  </View>
);

// --- Payment Modal ---
export const PaymentModal = ({ visible, onClose, plan, onConfirm }: PaymentModalProps) => {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card'>('card');
  
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');

  const handlePay = () => {
    if (!cardNumber || !expiryDate || !cvv || !cardHolderName) {
      Alert.alert('Missing Information', 'Please fill in all card details.');
      return;
    }
    
    const cleanCardNumber = cardNumber.replace(/\s/g, '');
    if (!/^\d{16}$/.test(cleanCardNumber)) {
      Alert.alert('Invalid Card', 'Card number must be 16 digits.');
      return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryDate)) {
      Alert.alert('Invalid Date', 'Expiry date must be in MM/YY format.');
      return;
    }
    
    const [month, year] = expiryDate.split('/');
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
      Alert.alert('Card Expired', 'The card has expired.');
      return;
    }

    if (!/^\d{3,4}$/.test(cvv)) {
      Alert.alert('Invalid CVV', 'CVV must be 3 or 4 digits.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onConfirm();
    }, 1500);
  };

  const amount = plan === 'gold' ? 'PKR 47,600' : 'PKR 95,200';

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
        >
          <View style={styles.bottomSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Confirm Upgrade</Text>
              <TouchableOpacity onPress={onClose}>
                <X size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
              <View style={styles.summaryContainer}>
                <Text style={styles.summaryLabel}>Plan Selected</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryValue}>{plan === 'gold' ? 'Gold Membership' : 'Platinum Membership'}</Text>
                  <Text style={styles.summaryAmount}>{amount}</Text>
                </View>
              </View>

              <Text style={styles.sectionTitle}>Select Payment Method</Text>
              <View style={styles.paymentMethods}>
                <TouchableOpacity 
                  style={[styles.methodCard, styles.selectedMethod]}
                  onPress={() => setPaymentMethod('card')}
                >
                  <CreditCard size={24} color={theme.colors.primary} />
                  <Text style={[styles.methodText, styles.selectedMethodText]}>Card</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Card Number</Text>
                  <TextInput
                    placeholder="0000 0000 0000 0000"
                    keyboardType="numeric"
                    value={cardNumber}
                    onChangeText={setCardNumber}
                    style={styles.input}
                    maxLength={16}
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={styles.row}>
                  <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.inputLabel}>Expiry Date</Text>
                    <TextInput
                      placeholder="MM/YY"
                      value={expiryDate}
                      onChangeText={setExpiryDate}
                      style={styles.input}
                      maxLength={5}
                      placeholderTextColor="#94A3B8"
                    />
                  </View>
                  <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                    <Text style={styles.inputLabel}>CVV</Text>
                    <TextInput
                      placeholder="123"
                      keyboardType="numeric"
                      value={cvv}
                      onChangeText={setCvv}
                      style={styles.input}
                      maxLength={3}
                      secureTextEntry
                      placeholderTextColor="#94A3B8"
                    />
                  </View>
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Card Holder Name</Text>
                  <TextInput
                    placeholder="John Doe"
                    value={cardHolderName}
                    onChangeText={setCardHolderName}
                    style={styles.input}
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <View style={styles.secureBadge}>
                <Lock size={14} color={theme.colors.text.secondary} />
                <Text style={styles.secureText}>Secure SSL Encryption</Text>
              </View>

              <TouchableOpacity 
                style={styles.payButton}
                onPress={handlePay}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.payButtonText}>Pay {amount}</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

// --- Membership Details Modal ---
export const MembershipDetailsModal = ({ visible, onClose, plan, onCancelMembership }: MembershipDetailsModalProps) => {
  
  const handleCancel = () => {
    Alert.alert(
      'Cancel Membership',
      'Are you sure you want to cancel? You will lose all premium benefits at the end of the billing period.',
      [
        { text: 'Keep Membership', style: 'cancel' },
        { text: 'Yes, Cancel', style: 'destructive', onPress: onCancelMembership }
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>My Membership</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LinearGradient
            colors={plan === 'gold' ? ['#FCD34D', '#F59E0B'] : ['#FFD700', '#FFA500']}
            style={styles.detailCard}
          >
            <View style={styles.detailHeader}>
              <Crown size={32} color="#FFF" />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.detailTitle}>{plan === 'gold' ? 'Gold Member' : 'Platinum Member'}</Text>
                <Text style={styles.detailSubtitle}>Active • Auto-renews Feb 7, 2026</Text>
              </View>
            </View>
            <View style={styles.detailStats}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Monthly Fee</Text>
                <Text style={styles.statValue}>{plan === 'gold' ? 'PKR 47,600' : 'PKR 95,200'}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Next Billing</Text>
                <Text style={styles.statValue}>Feb 7</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Plan Benefits</Text>
            {plan === 'gold' ? (
              <>
                <BenefitRow text="10% discount on all appointments" />
                <BenefitRow text="2 Recurring appointments/month" />
                <BenefitRow text="Priority booking access" />
              </>
            ) : (
              <>
                <BenefitRow text="20% discount on all appointments" />
                <BenefitRow text="4 Recurring appointments/month" />
                <BenefitRow text="Dedicated Physiotherapist" />
                <BenefitRow text="Priority booking & 24/7 support" />
              </>
            )}
          </View>

          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>Cancel Membership</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};

const BenefitRow = ({ text }: { text: string }) => (
  <View style={styles.benefitRow}>
    <CheckCircle size={20} color={theme.colors.primary} />
    <Text style={styles.benefitRowText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  planCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  planPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  featureList: {
    marginBottom: 20,
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
  },
  actionButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.divider,
  },
  actionButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  bottomSheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  summaryContainer: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#16A34A',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#0F172A',
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  methodCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    gap: 8,
    backgroundColor: '#FFFFFF',
  },
  selectedMethod: {
    borderColor: theme.colors.primary,
    backgroundColor: '#F0F9FF',
  },
  methodText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  selectedMethodText: {
    color: theme.colors.primary,
  },
  paymentIcon: {
    width: 32,
    height: 32,
  },
  formContainer: {
    gap: 16,
    marginBottom: 24,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#0F172A',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  helperText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  payButton: {
    backgroundColor: theme.colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 6,
  },
  secureText: {
    fontSize: 12,
    color: '#64748B',
  },
  detailCard: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  detailSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  detailStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 16,
  },
  statBox: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#0F172A',
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  benefitRowText: {
    fontSize: 16,
    color: '#334155',
  },
  cancelButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#EF4444',
    fontWeight: '600',
    fontSize: 16,
  },
});
