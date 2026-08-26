/**
 * Authentication Service
 * 
 * Handles all authentication-related operations including login, registration,
 * logout, and token management.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, TOKEN_KEY, USER_ROLE_KEY, USER_ID_KEY, USER_NAME_KEY } from '../config/api';
import { signOut } from "firebase/auth";
import { auth } from "../config/firebase";

interface LoginResponse {
    _id: string;
    name: string;
    email: string;
    role: 'patient' | 'physiotherapist' | 'admin';
    token: string;
}

interface RegisterData {
    name: string;
    email: string;
    password: string;
    role: 'patient' | 'physiotherapist';
    age?: string;
    height?: string;
    weight?: string;
    heightCm?: number;
    weightKg?: number;
    bmi?: number;
    // Optional physio fields
    phone?: string;
    address?: string;
    registrationNumber?: string;
    cnic?: string;
    clinicalAddress?: string;
    specialization?: string;
    experience?: string;
    qualification?: string;
    degreeCertificate?: string;
    licenseCertificate?: string;
    googleMeetLink?: string;
}

import { createUserWithEmailAndPassword } from "firebase/auth";

export const authService = {
    /**
     * Login user with email and password
     */
    async login(email: string, password: string): Promise<LoginResponse> {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || 'Login failed');
            }

            const rawData = await response.json();

            // Normalize role: backend returns 'physio', frontend uses 'physiotherapist'
            const role = rawData.role === 'physio' ? 'physiotherapist' : rawData.role;

            const data: LoginResponse = {
                ...rawData,
                role
            };

            // Store authentication data
            await AsyncStorage.multiSet([
                [TOKEN_KEY, data.token],
                [USER_ROLE_KEY, data.role],
                [USER_ID_KEY, data._id],
                [USER_NAME_KEY, data.name],
            ]);

            return data;
        } catch (error: any) {
            // Re-throw with more user-friendly message if it's a network error
            if (error.message === 'Network request failed' || error.message.includes('fetch')) {
                throw new Error('Unable to connect to server. Please check your internet connection.');
            }
            throw error;
        }
    },

    /**
     * Register a new user
     */
    async register(userData: RegisterData): Promise<LoginResponse> {
        try {
            // 1. Create user in Firebase first
            const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
            const firebaseUid = userCredential.user.uid;
            
            // 2. Register user in Backend (MongoDB)
            console.log(`[AuthService] Sending registration to backend: ${API_URL}/auth/register`);
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...userData,
                    firebaseUid // Send firebaseUid to backend
                }),
            });

            console.log(`[AuthService] Backend response status: ${response.status}`);

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`[AuthService] Backend failed: ${errorText}`);
                
                // If backend registration fails, delete the Firebase user to keep data consistent
                console.log('[AuthService] Rolling back Firebase user...');
                await userCredential.user.delete(); 
                
                try {
                    const error = JSON.parse(errorText);
                    throw new Error(error.message || 'Registration failed on server');
                } catch (e) {
                    throw new Error('Registration failed on server: ' + errorText);
                }
            }

            const rawData = await response.json();

            // Normalize role
            const role = rawData.role === 'physio' ? 'physiotherapist' : rawData.role;

            const data: LoginResponse = {
                ...rawData,
                role
            };

            // Store authentication data
            await AsyncStorage.multiSet([
                [TOKEN_KEY, data.token],
                [USER_ROLE_KEY, data.role],
                [USER_ID_KEY, data._id],
                [USER_NAME_KEY, data.name],
                ["firebaseToken", await userCredential.user.getIdToken()]
            ]);

            return data;
        } catch (error: any) {
             // Handle Firebase specific errors
             if (error.code === 'auth/email-already-in-use') {
                 throw new Error('Email is already in use.');
             }
             if (error.code === 'auth/weak-password') {
                 throw new Error('Password should be at least 6 characters.');
             }

            if (error.message === 'Network request failed' || error.message.includes('fetch')) {
                throw new Error('Unable to connect to server. Please check your internet connection.');
            }
            throw error;
        }
    },

    /**
     * Logout user and clear all stored data
     */
    async logout(): Promise<void> {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Firebase signOut error:", error);
        }
        
        await AsyncStorage.multiRemove([
            "firebaseToken",
            TOKEN_KEY,
            USER_ROLE_KEY,
            USER_ID_KEY,
            USER_NAME_KEY,
        ]);
    },

    /**
     * Get stored authentication token
     */
    async getToken(): Promise<string | null> {
        return await AsyncStorage.getItem(TOKEN_KEY);
    },

    /**
     * Get stored user role
     */
    async getUserRole(): Promise<string | null> {
        return await AsyncStorage.getItem(USER_ROLE_KEY);
    },

    /**
     * Get stored user ID
     */
    async getUserId(): Promise<string | null> {
        return await AsyncStorage.getItem(USER_ID_KEY);
    },

    /**
     * Get stored user name
     */
    async getUserName(): Promise<string | null> {
        return await AsyncStorage.getItem(USER_NAME_KEY);
    },

    /**
     * Check if user is authenticated
     */
    async isAuthenticated(): Promise<boolean> {
        const token = await this.getToken();
        return !!token;
    },
};
