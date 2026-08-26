import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, SafeAreaView, Platform, StatusBar, ActivityIndicator, Alert, Modal, FlatList } from 'react-native';
import { ArrowLeft, MapPin, Share2, Star, Calendar, X, Check } from 'lucide-react-native';
import BookingModal from './BookingModal';
import { theme } from '../theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';

interface FindPhysiotherapistScreenProps {
  onBack: () => void;
  onViewProfile?: (specialist: any) => void;
  onBookingSuccess?: () => void;
}

export default function FindPhysiotherapistScreen({ onBack, onViewProfile, onBookingSuccess }: FindPhysiotherapistScreenProps) {
  const [selectedSpecialist, setSelectedSpecialist] = useState<any>(null);
  const [specialists, setSpecialists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState('Gujranwala');
  const [showCityModal, setShowCityModal] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const fetchCities = async () => {
    try {
      setLoadingCities(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      const response = await fetch(`${API_URL}/physio/cities`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableCities(data);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
    } finally {
      setLoadingCities(false);
    }
  };

  const fetchPhysios = async (city?: string) => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

      let url = `${API_URL}/physio/all`;
      if (city) {
        url += `?city=${encodeURIComponent(city)}`;
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch physiotherapists');
      }

      const data = await response.json();
      
      const mapped = data.map((p: any) => ({
        id: p._id,
        name: p.userId ? p.userId.name : 'Unknown',
        specialization: p.specialization,
        rating: p.rating || 0,
        reviewCount: p.reviewCount || 0,
        distance: 'N/A',
        experience: p.experience || 'N/A',
        location: p.city || 'Clinic',
        qualification: p.qualification || 'Certified',
        price: 'PKR 3000',
        availability: p.isAvailable ? 'Available Today' : 'Unavailable',
        nextSlot: '10:00 AM',
        avatar: '👨‍⚕️'
      }));

      setSpecialists(mapped);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to load physiotherapists');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhysios(selectedCity);
    fetchCities();
  }, [selectedCity]);

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    setShowCityModal(false);
  };

  const handleBooking = (specialist: any) => {
    setSelectedSpecialist(specialist);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={onBack} style={styles.backButton}>
              <ArrowLeft size={20} color="#0F172A" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Find Physiotherapist</Text>
          </View>
          <TouchableOpacity style={styles.shareButton}>
            <Share2 size={18} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Main Content */}
        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {/* Location Card */}
          <View style={styles.locationCard}>
            <View style={styles.locationInfo}>
              <MapPin size={20} color="#14B8A6" />
              <View>
                <Text style={styles.locationLabel}>Your Location</Text>
                <Text style={styles.locationText}>{selectedCity}, Pakistan</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setShowCityModal(true)}>
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* City Selection Modal */}
          <Modal
            visible={showCityModal}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setShowCityModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.cityModalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select City</Text>
                  <TouchableOpacity onPress={() => setShowCityModal(false)}>
                    <X size={24} color="#1E293B" />
                  </TouchableOpacity>
                </View>

                {loadingCities ? (
                  <ActivityIndicator size="large" color="#14B8A6" style={{ marginVertical: 20 }} />
                ) : (
                  <FlatList
                    data={availableCities.length > 0 ? availableCities : ['Gujranwala']}
                    keyExtractor={(item) => item}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.cityItem,
                          selectedCity === item && styles.selectedCityItem
                        ]}
                        onPress={() => handleCitySelect(item)}
                      >
                        <Text style={[
                          styles.cityItemText,
                          selectedCity === item && styles.selectedCityItemText
                        ]}>
                          {item}
                        </Text>
                        {selectedCity === item && <Check size={20} color="#14B8A6" />}
                      </TouchableOpacity>
                    )}
                    ListEmptyComponent={
                      <Text style={styles.emptyCitiesText}>No other cities with active doctors found.</Text>
                    }
                  />
                )}
              </View>
            </View>
          </Modal>

          {/* Results Header */}
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>{specialists.length} Specialists found</Text>
            <TouchableOpacity style={styles.filterButton}>
              <Text style={styles.filterButtonText}>Filter</Text>
            </TouchableOpacity>
          </View>

          {/* Specialists List */}
          {loading ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 20 }} />
          ) : (
            specialists.map((specialist) => (
              <View key={specialist.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.avatarContainer}>
                    <Text style={styles.avatar}>{specialist.avatar}</Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.name}>{specialist.name}</Text>
                    <Text style={styles.specialization}>{specialist.specialization}</Text>
                    <View style={styles.ratingContainer}>
                      <Star size={14} color="#FBBF24" fill="#FBBF24" />
                      <Text style={styles.rating}>{specialist.rating}</Text>
                      <Text style={styles.reviews}>({specialist.reviewCount} reviews)</Text>
                    </View>
                  </View>
                  <View style={styles.distanceContainer}>
                    <MapPin size={14} color="#64748B" />
                    <Text style={styles.distance}>{specialist.distance}</Text>
                  </View>
                </View>

                <View style={styles.cardDetails}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Experience</Text>
                    <Text style={styles.detailValue}>{specialist.experience}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Location</Text>
                    <Text style={styles.detailValue}>{specialist.location}</Text>
                  </View>
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity 
                    style={styles.viewProfileButton}
                    onPress={() => onViewProfile && onViewProfile(specialist)}
                  >
                    <Text style={styles.viewProfileText}>View Profile</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.bookButton}
                    onPress={() => handleBooking(specialist)}
                  >
                    <Text style={styles.bookButtonText}>Book Appointment</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <BookingModal 
        visible={!!selectedSpecialist}
        specialist={selectedSpecialist || { name: '', specialty: '', avatar: '' }}
        onClose={() => setSelectedSpecialist(null)}
        onBookingSuccess={() => {
          setSelectedSpecialist(null);
          if (onBookingSuccess) onBookingSuccess();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    padding: 4,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  shareButton: {
    padding: 8,
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 80,
    gap: 16,
  },
  locationCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  locationText: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  changeButtonText: {
    fontSize: 14,
    color: '#14B8A6',
    fontWeight: '500',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  resultsCount: {
    fontSize: 13,
    color: '#64748B',
  },
  specialistsList: {
    gap: 12,
  },
  specialistCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  doctorInfoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 36,
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  specialization: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  reviews: {
    fontSize: 14,
    color: '#94A3B8',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  distance: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  cardDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 16,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: '#F3F4F6',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  viewProfileButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  viewProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  bookButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  // Added missing styles
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    fontSize: 32,
  },
  cardInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  // City Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  cityModalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
  },
  cityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  selectedCityItem: {
    backgroundColor: '#F0FDFA',
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  cityItemText: {
    fontSize: 16,
    color: '#475569',
  },
  selectedCityItemText: {
    color: '#14B8A6',
    fontWeight: '600',
  },
  emptyCitiesText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 20,
    fontSize: 14,
  },
});
