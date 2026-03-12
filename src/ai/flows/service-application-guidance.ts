'use server';
/**
 * @fileOverview Provides step-by-step guidance and prerequisites for applying for various bank services.
 *
 * - getServiceApplicationGuidance - A function that retrieves application guidance and prerequisites for a specified banking service.
 * - ServiceApplicationGuidanceInput - The input type for the getServiceApplicationGuidance function.
 * - ServiceApplicationGuidanceOutput - The return type for the getServiceApplicationGuidance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ServiceApplicationGuidanceInputSchema = z.object({
  serviceType: z
    .string()
    .describe(
      'The type of banking service the user is interested in (e.g., "loan", "credit card", "new account").'
    ),
});
export type ServiceApplicationGuidanceInput = z.infer<
  typeof ServiceApplicationGuidanceInputSchema
>;

const ServiceApplicationGuidanceOutputSchema = z.object({
  guidance: z
    .string()
    .describe(
      'Step-by-step instructions on how to apply for the specified banking service.'
    ),
  prerequisites: z
    .array(z.string())
    .describe(
      'A list of prerequisites or documents required for the application.'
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

Please provide:
1.  Clear, concise step-by-step instructions for applying for a {{{serviceType}}}.
2.  A detailed list of all necessary documents, eligibility criteria, or any other prerequisites a customer needs to fulfill before or during the application process.

Ensure the response is structured as a JSON object with 'guidance' containing the step-by-step instructions as a single string, and 'prerequisites' containing a list of individual prerequisite items as strings.`,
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
