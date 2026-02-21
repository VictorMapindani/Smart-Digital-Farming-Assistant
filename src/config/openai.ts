export const OPENAI_CONFIG = {
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    timeoutMs: 15000,
};

export const getOpenAIApiKey = (): string => {
    return OPENAI_CONFIG.apiKey.trim();
};
