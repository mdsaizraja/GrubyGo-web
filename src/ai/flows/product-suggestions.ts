'use server';

/**
 * @fileOverview An AI agent that provides product suggestions based on user history.
 *
 * - getProductSuggestions - A function that generates product suggestions.
 * - ProductSuggestionsInput - The input type for the getProductSuggestions function.
 * - ProductSuggestionsOutput - The return type for the getProductSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProductSuggestionsInputSchema = z.object({
  browsingHistory: z
    .string()
    .describe('The customer browsing history, as a string.'),
  pastPurchases: z
    .string()
    .describe('The customer past purchases, as a string.'),
});
export type ProductSuggestionsInput = z.infer<typeof ProductSuggestionsInputSchema>;

const ProductSuggestionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe('A list of suggested products based on the customer history.'),
});
export type ProductSuggestionsOutput = z.infer<typeof ProductSuggestionsOutputSchema>;

export async function getProductSuggestions(
  input: ProductSuggestionsInput
): Promise<ProductSuggestionsOutput> {
  return productSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'productSuggestionsPrompt',
  input: {schema: ProductSuggestionsInputSchema},
  output: {schema: ProductSuggestionsOutputSchema},
  prompt: `You are a personal shopping assistant. Based on the customer's browsing history and past purchases, provide a list of product suggestions.

Browsing History: {{{browsingHistory}}}
Past Purchases: {{{pastPurchases}}}

Suggestions:`,
});

const productSuggestionsFlow = ai.defineFlow(
  {
    name: 'productSuggestionsFlow',
    inputSchema: ProductSuggestionsInputSchema,
    outputSchema: ProductSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
