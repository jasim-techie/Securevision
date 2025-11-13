'use server';

/**
 * @fileOverview Assesses the risk level of a video based on detected anomalies.
 *
 * - assessAnomalyRiskLevel - A function that assesses the risk level of a video.
 * - AssessAnomalyRiskLevelInput - The input type for the assessAnomalyRiskLevel function.
 * - AssessAnomalyRiskLevelOutput - The return type for the assessAnomalyRiskLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessAnomalyRiskLevelInputSchema = z.object({
  videoInsights: z
    .string()
    .describe(
      'Insights about the video content, such as objects detected and actions observed.'
    ),
  anomalyDetections: z
    .string()
    .describe('Detailed descriptions of the anomalies detected in the video.'),
});
export type AssessAnomalyRiskLevelInput = z.infer<typeof AssessAnomalyRiskLevelInputSchema>;

const AssessAnomalyRiskLevelOutputSchema = z.object({
  riskLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('The assessed risk level of the video.'),
  riskReasoning: z
    .string()
    .describe('Explanation of why the video was assigned the given risk level.'),
});
export type AssessAnomalyRiskLevelOutput = z.infer<typeof AssessAnomalyRiskLevelOutputSchema>;

export async function assessAnomalyRiskLevel(
  input: AssessAnomalyRiskLevelInput
): Promise<AssessAnomalyRiskLevelOutput> {
  return assessAnomalyRiskLevelFlow(input);
}

const assessAnomalyRiskLevelPrompt = ai.definePrompt({
  name: 'assessAnomalyRiskLevelPrompt',
  input: {schema: AssessAnomalyRiskLevelInputSchema},
  output: {schema: AssessAnomalyRiskLevelOutputSchema},
  prompt: `You are an AI security expert responsible for assessing the risk level of videos based on anomaly detections and video insights.

  Based on the anomaly detections and video insights provided, determine the risk level of the video (low, medium, or high) and explain your reasoning.

  Anomaly Detections: {{{anomalyDetections}}}
  Video Insights: {{{videoInsights}}}

  Consider the severity and likelihood of the detected anomalies when determining the risk level.  For example, "just a man walking normally" is low.  A fight breaking out is high.

  Respond with the risk level (low, medium, or high) and a brief explanation of your reasoning in the riskReasoning field.  The riskReasoning should be no more than 2 sentences.
  `,
});

const assessAnomalyRiskLevelFlow = ai.defineFlow(
  {
    name: 'assessAnomalyRiskLevelFlow',
    inputSchema: AssessAnomalyRiskLevelInputSchema,
    outputSchema: AssessAnomalyRiskLevelOutputSchema,
  },
  async input => {
    const {output} = await assessAnomalyRiskLevelPrompt(input);
    return output!;
  }
);
