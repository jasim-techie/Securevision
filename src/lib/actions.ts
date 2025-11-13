'use server';

import { generateVideoInsights } from '@/ai/flows/generate-video-insights';
import { assessAnomalyRiskLevel } from '@/ai/flows/assess-anomaly-risk-level';
import type { AnalysisResult } from '@/lib/types';

export async function analyzeVideo(videoDataUri: string): Promise<AnalysisResult> {
  try {
    const insightsResult = await generateVideoInsights({ videoDataUri });
    const insight = insightsResult.insight;

    // As there is no separate anomaly detection flow, we will use the generated insight
    // as a proxy for both video insights and anomaly detections.
    const riskResult = await assessAnomalyRiskLevel({
      videoInsights: insight,
      anomalyDetections: insight,
    });

    return {
      insight,
      riskLevel: riskResult.riskLevel,
      riskReasoning: riskResult.riskReasoning,
    };
  } catch (error) {
    console.error('Error during video analysis:', error);
    throw new Error('Failed to analyze video.');
  }
}
