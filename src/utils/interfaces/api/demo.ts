export type DemoIndustryId = 'banking' | 'healthcare' | 'novapay' | 'pressure-washing';
export type VoiceGender = 'male' | 'female';
export type CallLanguage = 'english' | 'urdu';

export type DemoOption = {
  id: string;
  industryId: DemoIndustryId;
  label: string;
  industry: string;
  description: string;
  greetingScript: string;
  voice: string;
  maxDurationSeconds: number;
};

export type GetDemoOptionsResponse = {
  status: boolean;
  responseCode: string;
  responseDescription: string;
  data: DemoOption[];
};

export type DemoSession = {
  demoSessionId: string;
  demoId: string;
  industryId: DemoIndustryId;
  industry: string;
  label: string;
  description: string;
  token: string;
  webrtcUrl: string;
  expiresAt: string;
  voice: string;
  gender: VoiceGender;
  language: CallLanguage;
  greetingScript: string;
  maxDurationSeconds: number;
};

export type CreateDemoSessionRequest = {
  demoId: string;
  gender: VoiceGender;
  language: CallLanguage;
};

export type CreateDemoSessionResponse = {
  status: boolean;
  responseCode: string;
  responseDescription: string;
  data: DemoSession;
};
