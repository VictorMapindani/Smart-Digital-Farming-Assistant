export const OPENAI_CONFIG = {
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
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

    // No extra headers for OpenAI

    return headers;
};
