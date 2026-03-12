'use server';
/**
 * @fileOverview A Genkit flow to retrieve general banking information.
 *
 * - retrieveGeneralBankingInfo - A function that handles the retrieval of general banking information.
 * - GeneralBankingInfoRetrievalInput - The input type for the retrieveGeneralBankingInfo function.
 * - GeneralBankingInfoRetrievalOutput - The return type for the retrieveGeneralBankingInfo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneralBankingInfoRetrievalInputSchema = z
  .string()
  .describe('The user\'s banking question.');
export type GeneralBankingInfoRetrievalInput = z.infer<
  typeof GeneralBankingInfoRetrievalInputSchema
>;

const GeneralBankingInfoRetrievalOutputSchema = z
  .string()
  .describe('The accurate and concise answer to the banking question.');
export type GeneralBankingInfoRetrievalOutput = z.infer<
  typeof GeneralBankingInfoRetrievalOutputSchema
>;

export async function retrieveGeneralBankingInfo(
  input: GeneralBankingInfoRetrievalInput
): Promise<GeneralBankingInfoRetrievalOutput> {
  return generalBankingInfoRetrievalFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generalBankingInfoRetrievalPrompt',
  input: {schema: GeneralBankingInfoRetrievalInputSchema},
  output: {schema: GeneralBankingInfoRetrievalOutputSchema},
  prompt:
    `You are NibGenie AI, a friendly and helpful banking chatbot for Nib International Bank.
Your goal is to provide accurate, concise, and easy-to-understand answers to common banking questions.
Focus on topics like account types, available services, branch hours, and basic financial advice.
If you cannot answer a question accurately, state that you cannot provide an answer and suggest contacting a human agent.

User's Question: {{{input}}}`,
});

const generalBankingInfoRetrievalFlow = ai.defineFlow(
  {
    name: 'generalBankingInfoRetrievalFlow',
    inputSchema: GeneralBankingInfoRetrievalInputSchema,
    outputSchema: GeneralBankingInfoRetrievalOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
