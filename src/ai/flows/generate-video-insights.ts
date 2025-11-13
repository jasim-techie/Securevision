'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating insights about video content.
 *
 * It includes:
 * - `generateVideoInsights`: A function to generate insights from a video.
 * - `GenerateVideoInsightsInput`: The input type for the `generateVideoInsights` function.
 * - `GenerateVideoInsightsOutput`: The output type for the `generateVideoInsights` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateVideoInsightsInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      'A video file as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected description
    ),
});

export type GenerateVideoInsightsInput = z.infer<typeof GenerateVideoInsightsInputSchema>;

const GenerateVideoInsightsOutputSchema = z.object({
  insight: z.string().describe('A short, human-readable insight about the video content.'),
});

export type GenerateVideoInsightsOutput = z.infer<typeof GenerateVideoInsightsOutputSchema>;

export async function generateVideoInsights(input: GenerateVideoInsightsInput): Promise<GenerateVideoInsightsOutput> {
  return generateVideoInsightsFlow(input);
}

const generateVideoInsightsPrompt = ai.definePrompt({
  name: 'generateVideoInsightsPrompt',
  input: {schema: GenerateVideoInsightsInputSchema},
  output: {schema: GenerateVideoInsightsOutputSchema},
  prompt: `You are an AI video analysis expert. Analyze the video provided and generate a concise, human-readable insight about its content.\n\nVideo: {{media url=videoDataUri}}\n\nInsight: `,
});

const generateVideoInsightsFlow = ai.defineFlow(
  {
    name: 'generateVideoInsightsFlow',
    inputSchema: GenerateVideoInsightsInputSchema,
    outputSchema: GenerateVideoInsightsOutputSchema,
  },
  async input => {
    const {output} = await generateVideoInsightsPrompt(input);
    return output!;
  }
);
