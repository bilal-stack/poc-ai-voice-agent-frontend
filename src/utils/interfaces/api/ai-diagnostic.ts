export type AiDiagnosticPhaseDetails = {
  source?: string;
  topics?: string[];
  resolved?: boolean;
  sentiment?: string;
  actionItems?: string[];
  callerIntent?: string;
  inferredOutcome?: string;
  confidencePercentage?: number;
  evidence?: string[];
  reasoning?: string;
};

export type AiDiagnosticPhase = {
  phase: string;
  status: string;
  details?: AiDiagnosticPhaseDetails;
};

export type SentimentParticipant = {
  averageScore?: number;
  dominantEmotion?: string;
  engagementScore?: number;
  finalScore?: number;
  initialScore?: number;
  escalationRisk?: string;
  emotionIntensity?: number;
};

export type SentimentAnalysisReport = {
  overall?: {
    score: number;
    magnitude: number;
    sentiment: string;
    confidence: number;
  };
  generatedAt?: string;
  progression?: unknown[];
  byParticipant?: {
    agent?: SentimentParticipant;
    customer?: SentimentParticipant;
  };
  resolutionSentiment?: string;
};

export type AiDiagnostic = {
  diagnosis: AiDiagnosticPhase[];
  confidence: number;
  sentimentAnalysisReport?: SentimentAnalysisReport | null;
};

export type CallMetadata = {
  callSid?: string;
  direction?: string;
  callerNumber?: string;
  dialedNumber?: string;
};
