
import axios from 'axios';
import { BASE_URL } from './config';

interface CustomerLoginData {
    phone: string;
}

export const customerLogin = async (data: CustomerLoginData) => {
    try {
        const response = await axios.post(`${BASE_URL}/api/customer/login`, data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error('Axios error during customer login:', error.message);
            // You can also access error.response, error.request etc.
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error('Error Response Data:', error.response.data);
                console.error('Error Response Status:', error.response.status);
                console.error('Error Response Headers:', error.response.headers);
            } else if (error.request) {
                // The request was made but no response was received
                console.error('Error Request:', error.request);
            }
            throw error.response?.data || new Error('An unknown error occurred during login.');
        } else {
            console.error('An unexpected error occurred during customer login:', error);
            throw new Error('An unexpected error occurred.');
        }
    }
};
