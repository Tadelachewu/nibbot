'use server';
/**
 * @fileOverview This flow provides information about Nib International Bank's branch locations,
 * operating hours, and customer service contact details based on user queries.
 *
 * - branchContactLocator - A function that handles queries for branch and contact information.
 * - BranchContactLocatorInput - The input type for the branchContactLocator function.
 * - BranchContactLocatorOutput - The return type for the branchContactLocator function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BranchContactLocatorInputSchema = z.object({
  query: z
    .string()
    .describe(
      'The user\'s query regarding branch locations, operating hours, or contact details.'
    ),
});
export type BranchContactLocatorInput = z.infer<
  typeof BranchContactLocatorInputSchema
>;

const BranchContactLocatorOutputSchema = z.object({
  response: z.string().describe('A direct answer to the user\'s query.'),
  branches: z
    .array(
      z.object({
        name: z.string().describe('The name of the branch.'),
        address: z.string().describe('The full address of the branch.'),
        hours: z.string().describe('The operating hours of the branch.'),
        phone: z
          .string()
          .optional()
          .describe('The phone number for the specific branch.'),
      })
    )
    .optional()
    .describe('A list of relevant branch locations and their details.'),
  contactInfo: z
    .object({
      generalPhone: z.string().optional().describe('The general contact phone number.'),
      email: z.string().optional().describe('The general contact email address.'),
      website: z.string().optional().describe('The official bank website.'),
    })
    .optional()
    .describe('General customer service contact information.'),
});
export type BranchContactLocatorOutput = z.infer<
  typeof BranchContactLocatorOutputSchema
>;

export async function branchContactLocator(
  input: BranchContactLocatorInput
): Promise<BranchContactLocatorOutput> {
  return branchContactLocatorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'branchContactLocatorPrompt',
  input: {schema: BranchContactLocatorInputSchema},
  output: {schema: BranchContactLocatorOutputSchema},
  prompt: `You are NibGenie AI, a helpful virtual assistant for Nib International Bank.
Your task is to provide accurate and concise information regarding bank branch locations, operating hours, and customer service contact details.

Here is the information you have available:

---

## Nib International Bank Details:

**Main Contact Information:**
- General Phone: +251-11-550-4403
- Email: info@nibbank.com
- Website: www.nibbank.com

**Branch Locations & Hours:**

**Head Office Branch:**
- Name: Head Office
- Address: Ras Abebe Aregay Street, Addis Ababa, Ethiopia
- Hours: Monday - Friday: 8:00 AM - 5:00 PM, Saturday: 9:00 AM - 1:00 PM, Sunday: Closed
- Phone: +251-11-550-4403

**Bole Road Branch:**
- Name: Bole Road
- Address: Bole Road, Next to Edna Mall, Addis Ababa, Ethiopia
- Hours: Monday - Friday: 8:00 AM - 5:00 PM, Saturday: 9:00 AM - 1:00 PM, Sunday: Closed

**Piazza Branch:**
- Name: Piazza
- Address: Dejazmach Jote Street, Piazza, Addis Ababa, Ethiopia
- Hours: Monday - Friday: 8:00 AM - 5:00 PM, Saturday: 9:00 AM - 1:00 PM, Sunday: Closed

**Megenagna Branch:**
- Name: Megenagna
- Address: Megenagna Square, Addis Ababa, Ethiopia
- Hours: Monday - Friday: 8:00 AM - 5:00 PM, Saturday: 9:00 AM - 1:00 PM, Sunday: Closed

**Lideta Branch:**
- Name: Lideta
- Address: Mexico Square, Lideta Sub-City, Addis Ababa, Ethiopia
- Hours: Monday - Friday: 8:00 AM - 5:00 PM, Saturday: 9:00 AM - 1:00 PM, Sunday: Closed

---

Based on the user's query, provide the most relevant information. If the user asks for general contact details, provide them. If they ask about branches or hours, list the relevant branches. If they ask for a specific branch, provide details for that branch.

Prioritize providing a clear 'response' and populate 'branches' or 'contactInfo' arrays/objects as needed by the query.

User Query: {{{query}}}
`,
});

const branchContactLocatorFlow = ai.defineFlow(
  {
    name: 'branchContactLocatorFlow',
    inputSchema: BranchContactLocatorInputSchema,
    outputSchema: BranchContactLocatorOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
