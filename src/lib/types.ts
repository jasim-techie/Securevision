export type RiskLevel = 'low' | 'medium' | 'high';

export type AnalysisResult = {
  insight: string;
  riskLevel: RiskLevel;
  riskReasoning: string;
};
