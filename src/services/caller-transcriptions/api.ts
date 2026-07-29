import ENDPOINTS from '@/utils/enums/endpoints';
import { requestJson } from '@/utils/helpers/request-json';
import type { AiDiagnostic } from '@/utils/interfaces/api/ai-diagnostic';
import type { DemoIndustryId } from '@/utils/interfaces/api/demo';

export type AnalyzeCallTranscriptionSpeaker = 'visitor' | 'agent' | 'Caller' | 'AI Agent';

export type AnalyzeCallTranscriptionTranscriptRow = {
  speaker: AnalyzeCallTranscriptionSpeaker;
  text: string;
  timestampMs?: number;
  timelineSecond?: number;
};

export type AnalyzeCallTranscriptionPayload = {
  demoSessionId?: string;
  demoId?: string;
  industryId?: DemoIndustryId;
  transcript: AnalyzeCallTranscriptionTranscriptRow[];
};

export type AnalyzeCallTranscriptionResponse = {
  status: boolean;
  responseCode: string;
  responseDescription: string;
  data: {
    callSummary: string;
    outcome?: string | null;
    aiDiagnostic: AiDiagnostic;
  };
};

export const AnalyzeCallTranscriptionApi = async (
  payload: AnalyzeCallTranscriptionPayload,
): Promise<AnalyzeCallTranscriptionResponse> => {
  return requestJson<AnalyzeCallTranscriptionResponse>(ENDPOINTS.ANALYZE_CALL_TRANSCRIPTION, {
    method: 'POST',
    body: payload,
  });
};
