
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
            throw error.response?.data || new Error('An unknown error occurred');
        } else {
            console.error('An unexpected error occurred during customer login:', error);
            throw new Error('An unexpected error occurred');
        }
    }
};
