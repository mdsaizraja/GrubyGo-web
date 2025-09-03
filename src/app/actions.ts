'use server';

import {
  getProductSuggestions,
  type ProductSuggestionsInput,
} from '@/ai/flows/product-suggestions';

export async function fetchProductSuggestions(input: ProductSuggestionsInput) {
  try {
    const result = await getProductSuggestions(input);
    return result;
  } catch (error) {
    console.error('Error fetching product suggestions:', error);
    // In a real app, you would handle this more gracefully
    return { suggestions: 'Could not fetch suggestions at this time.' };
  }
}
