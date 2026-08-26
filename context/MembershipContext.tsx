import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

type MembershipType = 'none' | 'gold' | 'platinum';

interface MembershipContextType {
  currentMembership: MembershipType;
  setMembership: (plan: MembershipType) => void;
  loading: boolean;
  subscriptionDetails: any | null;
}

const MembershipContext = createContext<MembershipContextType | undefined>(undefined);

export const MembershipProvider = ({ children }: { children: ReactNode }) => {
  const [currentMembership, setCurrentMembership] = useState<MembershipType>('none');
  const [loading, setLoading] = useState(true);
  const [subscriptionDetails, setSubscriptionDetails] = useState<any | null>(null);

  useEffect(() => {
    const loadMembership = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        if (!token) {
          setLoading(false);
          return;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

        const response = await fetch(`${API_URL}/subscription/status`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        const data = await response.json();

        if (data.success && data.data.isSubscribed && data.data.plan) {
          const planName = data.data.plan.name.toLowerCase();
          if (planName === 'gold' || planName === 'platinum') {
            setCurrentMembership(planName as MembershipType);
            setSubscriptionDetails({
              startDate: data.data.startDate || new Date().toISOString(),
              endDate: data.data.endDate,
              plan: data.data.plan
            });
          }
        }
      } catch (error) {
        // Don't log timeout errors to console to avoid noise
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Failed to load membership status:', error);
        }
      } finally {
        setLoading(false);
      }
    };
    loadMembership();
  }, []);

  const setMembership = (plan: MembershipType) => {
    setCurrentMembership(plan);
  };

  return (
    <MembershipContext.Provider value={{ currentMembership, setMembership, loading, subscriptionDetails }}>
      {children}
    </MembershipContext.Provider>
  );
};

export const useMembership = () => {
  const context = useContext(MembershipContext);
  if (!context) {
    throw new Error('useMembership must be used within a MembershipProvider');
  }
  return context;
};
