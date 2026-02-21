export const OPENAI_CONFIG = {
    apiKey: '',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-4o-mini',
    timeoutMs: 15000,
    appName: 'AgriSphere',
    appUrl: 'https://agrisphere.local',
};

export const getOpenAIApiKey = (): string => {
    return OPENAI_CONFIG.apiKey.trim();
};

export const getAIRequestHeaders = (apiKey: string): Record<string, string> => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
    };

    if (OPENAI_CONFIG.baseUrl.includes('openrouter.ai')) {
        headers['HTTP-Referer'] = OPENAI_CONFIG.appUrl;
        headers['X-Title'] = OPENAI_CONFIG.appName;
    }

    return headers;
};
