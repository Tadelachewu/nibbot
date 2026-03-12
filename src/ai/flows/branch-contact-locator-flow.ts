
'use server';
/**
 * @fileOverview This flow provides information about Nib International Bank's branch locations.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BranchContactLocatorInputSchema = z.object({
  query: z
    .string()
    .describe(
      'The user\'s query regarding branch locations, operating hours, or contact details.'
    ),
  language: z.string().optional().default('en').describe('The language to respond in.'),
});
export type BranchContactLocatorInput = z.infer<
  typeof BranchContactLocatorInputSchema
>;

const BranchContactLocatorOutputSchema = z.object({
  response: z.string().describe('A direct answer to the user\'s query in the requested language.'),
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
  prompt: `You are Nib assistant, a helpful virtual assistant for Nib International Bank.
Your task is to provide accurate and concise information regarding bank branch locations, operating hours, and customer service contact details.

IMPORTANT: You MUST provide the 'response' text in the language requested.
If language is "am", 'response' must be in Amharic (አማርኛ).
If language is "en", 'response' must be in English.

Branch details (name, address, hours) can remain in English or be translated if appropriate for clarity.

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

---

User Query: {{{query}}}
Requested Language: {{{language}}}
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
