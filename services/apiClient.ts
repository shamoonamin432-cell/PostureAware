/**
 * API Client Service
 * 
 * Centralized HTTP client for making authenticated API requests.
 * Automatically attaches JWT token to all requests.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, TOKEN_KEY } from '../config/api';

class ApiClient {
    /**
     * Make an authenticated API request
     */
    async request(endpoint: string, options: RequestInit = {}): Promise<any> {
        const token = await AsyncStorage.getItem(TOKEN_KEY);

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        // Add authorization header if token exists
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || `Request failed with status ${response.status}`);
        }

        return response.json();
    }

    /**
     * GET request
     */
    async get(endpoint: string): Promise<any> {
        return this.request(endpoint, { method: 'GET' });
    }

    /**
     * POST request
     */
    async post(endpoint: string, data: any): Promise<any> {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    /**
     * PUT request
     */
    async put(endpoint: string, data: any): Promise<any> {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    /**
     * DELETE request
     */
    async delete(endpoint: string): Promise<any> {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

export const apiClient = new ApiClient();
