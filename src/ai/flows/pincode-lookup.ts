
'use server';
/**
 * @fileOverview A flow to look up a pincode from geographic coordinates.
 *
 * - pincodeLookup - A function that takes latitude and longitude and returns the pincode.
 * - PincodeLookupInput - The input type for the pincodeLookup function.
 * - PincodeLookupOutput - The return type for the pincodeLookup function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PincodeLookupInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type PincodeLookupInput = z.infer<typeof PincodeLookupInputSchema>;

const PincodeLookupOutputSchema = z.object({
  pincode: z.string().describe('The 6-digit postal code (pincode) for the given coordinates.'),
});
export type PincodeLookupOutput = z.infer<typeof PincodeLookupOutputSchema>;

export async function pincodeLookup(input: PincodeLookupInput): Promise<PincodeLookupOutput> {
  return pincodeLookupFlow(input);
}

const prompt = ai.definePrompt({
  name: 'pincodeLookupPrompt',
  input: { schema: PincodeLookupInputSchema },
  output: { schema: PincodeLookupOutputSchema },
  prompt: `You are an expert reverse geocoding system. Your task is to determine the most accurate 6-digit postal code (also known as a PIN code or pincode) for the given geographical coordinates. Be very precise. The pincode should be for the exact location, not a nearby area. Return only the 6-digit pincode in the output.

Latitude: {{{latitude}}}
Longitude: {{{longitude}}}`,
});

const pincodeLookupFlow = ai.defineFlow(
  {
    name: 'pincodeLookupFlow',
    inputSchema: PincodeLookupInputSchema,
    outputSchema: PincodeLookupOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
        throw new Error('Could not determine pincode from coordinates.');
    }
    // A final validation to ensure the output is a 6-digit number
    if (!/^\d{6}$/.test(output.pincode)) {
        throw new Error('AI returned an invalid pincode format.');
    }
    return output;
  }
);
