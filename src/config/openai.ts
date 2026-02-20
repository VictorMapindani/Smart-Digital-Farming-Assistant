import Config from 'react-native-config';

export const OPENAI_CONFIG = {
    apiKey: Config.OPENAI_API_KEY || '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    timeoutMs: 15000,
};

export const getOpenAIApiKey = (): string => OPENAI_CONFIG.apiKey.trim();
