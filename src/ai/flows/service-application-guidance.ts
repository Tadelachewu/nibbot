'use server';
/**
 * @fileOverview Provides step-by-step guidance and prerequisites for applying for various bank services.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ServiceApplicationGuidanceInputSchema = z.object({
  serviceType: z
    .string()
    .describe(
      'The type of banking service the user is interested in (e.g., "loan", "credit card", "new account").'
    ),
  language: z.string().optional().default('en').describe('The language to respond in.'),
});
export type ServiceApplicationGuidanceInput = z.infer<
  typeof ServiceApplicationGuidanceInputSchema
>;

const ServiceApplicationGuidanceOutputSchema = z.object({
  guidance: z
    .string()
    .describe(
      'Step-by-step instructions on how to apply for the specified banking service in the requested language.'
    ),
  prerequisites: z
    .array(z.string())
    .describe(
      'A list of prerequisites or documents required for the application in the requested language.'
    ),
});
export type ServiceApplicationGuidanceOutput = z.infer<
  typeof ServiceApplicationGuidanceOutputSchema
>;

export async function getServiceApplicationGuidance(
  input: ServiceApplicationGuidanceInput
): Promise<ServiceApplicationGuidanceOutput> {
  return serviceApplicationGuidanceFlow(input);
}

const serviceApplicationGuidancePrompt = ai.definePrompt({
  name: 'serviceApplicationGuidancePrompt',
  input: { schema: ServiceApplicationGuidanceInputSchema },
  output: { schema: ServiceApplicationGuidanceOutputSchema },
  prompt: `You are a helpful banking assistant for Nib International Bank. Your goal is to provide clear, step-by-step guidance and a list of prerequisites for customers applying for banking services.

The user is interested in applying for a '{{{serviceType}}}'.

IMPORTANT: You MUST provide 'guidance' and 'prerequisites' in the language requested.
If language is "am", respond in Amharic (አማርኛ).
If language is "en", respond in English.

User Input: {{{serviceType}}}
Requested Language: {{{language}}}`,
});

const serviceApplicationGuidanceFlow = ai.defineFlow(
  {
    name: 'serviceApplicationGuidanceFlow',
    inputSchema: ServiceApplicationGuidanceInputSchema,
    outputSchema: ServiceApplicationGuidanceOutputSchema,
  },
  async (input) => {
    const { output } = await serviceApplicationGuidancePrompt(input);
    return output!;
  }
);
