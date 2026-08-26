import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Modal, 
  ScrollView, 
  ActivityIndicator,
  SafeAreaView,
  Dimensions
} from 'react-native';
import { 
  Check, 
  X, 
  CreditCard, 
  ShieldCheck, 
  Crown, 
  ChevronRight, 
  Lock
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface PlatinumUpgradeModalProps {
  visible: boolean;
  onClose: () => void;
  onUpgradeComplete: () => void;
}

export default function PlatinumUpgradeModal({ 
  visible, 
  onClose, 
  onUpgradeComplete 
}: PlatinumUpgradeModalProps) {
  const [step, setStep] = useState<'benefits' | 'setup' | 'payment'>('benefits');
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

  const benefits = [
    'Advanced patient analytics & exportable reports',
    'Unlimited patient profiles',
    'Priority support 24/7',
    'Custom branding on reports',
    'AI-powered posture analysis',
    'Team management features'
  ];

  const handleSubscribe = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      onUpgradeComplete();
    }, 2000);
  };

  const renderBenefitsStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.headerIconContainer}>
        <LinearGradient
          colors={['#FDE68A', '#F59E0B']}
          style={styles.headerIcon}
        >
          <Crown size={32} color="#ffffff" />
        </LinearGradient>
      </View>
      
      <Text style={styles.title}>Upgrade to Platinum</Text>
      <Text style={styles.subtitle}>
        Unlock the full potential of your practice with advanced features and unlimited access.
      </Text>

      <View style={styles.benefitsList}>
        {benefits.map((benefit, index) => (
          <View key={index} style={styles.benefitItem}>
            <View style={styles.checkIcon}>
              <Check size={14} color="#16a34a" />
            </View>
            <Text style={styles.benefitText}>{benefit}</Text>
          </View>
        ))}
      </View>

      <View style={styles.pricingContainer}>
        <TouchableOpacity 
          style={[styles.planOption, selectedPlan === 'monthly' && styles.selectedPlan]}
          onPress={() => setSelectedPlan('monthly')}
        >
          <View style={styles.planHeader}>
            <Text style={[styles.planName, selectedPlan === 'monthly' && styles.selectedPlanText]}>Monthly</Text>
            {selectedPlan === 'monthly' && <View style={styles.selectedBadge}><Check size={12} color="#fff" /></View>}
          </View>
          <Text style={styles.planPrice}>PKR 8,500<Text style={styles.planPeriod}>/mo</Text></Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.planOption, selectedPlan === 'annual' && styles.selectedPlan]}
          onPress={() => setSelectedPlan('annual')}
        >
          <View style={styles.planHeader}>
            <Text style={[styles.planName, selectedPlan === 'annual' && styles.selectedPlanText]}>Annual</Text>
            <View style={styles.saveBadge}>
              <Text style={styles.saveText}>SAVE 20%</Text>
            </View>
          </View>
          <Text style={styles.planPrice}>PKR 81,600<Text style={styles.planPeriod}>/yr</Text></Text>
          <Text style={styles.equivalentPrice}>Equivalent to PKR 6,800/mo</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.primaryButton}
        onPress={() => setStep('payment')}
      >
        <Text style={styles.primaryButtonText}>Continue to Payment</Text>
        <ChevronRight size={20} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );

  const renderPaymentStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.title}>Secure Payment</Text>
      <Text style={styles.subtitle}>Complete your subscription to activate Platinum features.</Text>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Plan</Text>
          <Text style={styles.summaryValue}>Platinum {selectedPlan === 'annual' ? 'Annual' : 'Monthly'}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Amount</Text>
          <Text style={styles.summaryValue}>
            {selectedPlan === 'annual' ? 'PKR 81,600' : 'PKR 8,500'}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total to Pay</Text>
          <Text style={styles.totalValue}>
            {selectedPlan === 'annual' ? 'PKR 81,600' : 'PKR 8,500'}
          </Text>
        </View>
      </View>

      <View style={styles.secureNote}>
        <Lock size={16} color="#64748b" />
        <Text style={styles.secureText}>Payments are secure and encrypted</Text>
      </View>

      <TouchableOpacity 
        style={styles.primaryButton}
        onPress={handleSubscribe}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <>
            <Text style={styles.primaryButtonText}>Pay & Subscribe</Text>
            <ShieldCheck size={20} color="#ffffff" />
          </>
        )}
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.secondaryButton}
        onPress={() => setStep('benefits')}
        disabled={loading}
      >
        <Text style={styles.secondaryButtonText}>Back to Plans</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={onClose}
          >
            <X size={24} color="#64748b" />
          </TouchableOpacity>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            {step === 'benefits' && renderBenefitsStep()}
            {step === 'payment' && renderPaymentStep()}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '90%',
    padding: 24,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 8,
  },
  stepContainer: {
    paddingBottom: 40,
  },
  headerIconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  benefitsList: {
    marginBottom: 32,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 20,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  benefitText: {
    fontSize: 15,
    color: '#334155',
    flex: 1,
  },
  pricingContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  planOption: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#ffffff',
  },
  selectedPlan: {
    borderColor: '#16a34a',
    backgroundColor: '#f0fdf4',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  selectedPlanText: {
    color: '#16a34a',
  },
  selectedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  saveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  planPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  planPeriod: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748b',
  },
  equivalentPrice: {
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: '#16a34a',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 14,
    marginBottom: 16,
    shadowColor: '#16a34a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  secondaryButton: {
    padding: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#64748b',
    fontSize: 16,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#64748b',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#16a34a',
  },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  secureText: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 8,
  },
});
