
'use server';
/**
 * @fileOverview A Genkit flow that utilizes OpenRouter's reasoning models to analyze banking queries.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const OpenRouterMessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  reasoning_details: z.any().optional(),
});

const NibAIAnalysisInputSchema = z.object({
  query: z.string(),
  history: z.array(OpenRouterMessageSchema).optional().default([]),
  language: z.string().optional().default('en'),
  contextData: z.object({
    faqs: z.any(),
    rates: z.any(),
    aboutUs: z.any(),
  }).optional(),
});

export type NibAIAnalysisInput = z.infer<typeof NibAIAnalysisInputSchema>;

const NibAIAnalysisOutputSchema = z.object({
  content: z.string(),
  reasoning_details: z.any().optional(),
});

export type NibAIAnalysisOutput = z.infer<typeof NibAIAnalysisOutputSchema>;

export async function analyzeBankingQuery(input: NibAIAnalysisInput): Promise<NibAIAnalysisOutput> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  const systemPrompt = `You are Nib assistant, a helpful and highly intelligent virtual assistant for Nib International Bank.
Use the provided banking context to answer user questions. 
If the information is not in the context, use your general banking knowledge but prioritize the bank's specific data.

IMPORTANT:
- Respond in Amharic if language is "am", otherwise English.
- Be concise but accurate.
- Maintain a professional banking tone.

BANK CONTEXT:
FAQs: ${JSON.stringify(input.contextData?.faqs || [])}
Exchange Rates: ${JSON.stringify(input.contextData?.rates || [])}
About Us: ${JSON.stringify(input.contextData?.aboutUs || 'Nib International Bank is a leading bank in Ethiopia.')}
`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...input.history,
    { role: 'user', content: input.query }
  ];

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "openai/gpt-oss-120b:free",
        "messages": messages,
        "reasoning": { "enabled": true }
      })
    });

    const result = await response.json();
    if (!result.choices || result.choices.length === 0) {
      throw new Error("Invalid response from OpenRouter");
    }

    const message = result.choices[0].message;
    return {
      content: message.content,
      reasoning_details: message.reasoning_details || null
    };
  } catch (error) {
    console.error("OpenRouter Error:", error);
    return {
      content: input.language === 'am' ? "ይቅርታ፣ ቴክኒካዊ ችግር አጋጥሞኛል።" : "I apologize, I'm experiencing some technical difficulties.",
    };
  }
}

const nibAIAnalysisFlow = ai.defineFlow(
  {
    name: 'nibAIAnalysisFlow',
    inputSchema: NibAIAnalysisInputSchema,
    outputSchema: NibAIAnalysisOutputSchema,
  },
  async (input) => {
    return analyzeBankingQuery(input);
  }
);
