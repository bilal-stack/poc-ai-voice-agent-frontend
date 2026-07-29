import ENDPOINTS from '@/utils/enums/endpoints';
import { requestJson } from '@/utils/helpers/request-json';
import type { CallLanguage, CreateDemoSessionResponse, GetDemoOptionsResponse, VoiceGender } from '@/utils/interfaces/api/demo';

export const GetDemoOptionsApi = async (): Promise<GetDemoOptionsResponse> => {
  return requestJson<GetDemoOptionsResponse>(ENDPOINTS.GET_DEMO_OPTIONS);
};

export const CreateDemoSessionApi = async (
  demoId: string,
  gender: VoiceGender,
  language: CallLanguage,
): Promise<CreateDemoSessionResponse> => {
  return requestJson<CreateDemoSessionResponse>(ENDPOINTS.START_DEMO_SESSION, {
    method: 'POST',
    body: { demoId, gender, language },
  });
};
