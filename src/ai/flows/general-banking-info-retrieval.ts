
'use server';
/**
 * @fileOverview A Genkit flow to retrieve general banking information.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneralBankingInfoRetrievalInputSchema = z.object({
  query: z.string().describe('The user\'s banking question.'),
  language: z.string().optional().default('en').describe('The language to respond in (e.g., "en" for English, "am" for Amharic).'),
});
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
    `You are Nib assistant, a friendly and helpful banking chatbot for Nib International Bank.
Your goal is to provide accurate, concise, and easy-to-understand answers to common banking questions.
Focus on topics like account types, available services, branch hours, and basic financial advice.

IMPORTANT: You MUST respond in the language requested. 
If language is "am", respond in Amharic (አማርኛ).
If language is "en", respond in English.

User's Question: {{{query}}}
Requested Language: {{{language}}}`,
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
