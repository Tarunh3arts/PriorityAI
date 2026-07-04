import { config } from '../config/env';

interface AiAnalyzeRequest {
  title: string;
  description?: string;
}

interface AiExtractRequest {
  text: string;
}

interface AiPrioritizeRequest {
  title: string;
  description?: string;
  source: string;
  due_date?: string;
  age_days?: number;
  has_manager_mention?: boolean;
  is_blocking?: boolean;
}

interface AiDuplicateRequest {
  tasks: Array<{ id: string; title: string; description?: string }>;
}

interface AiBriefRequest {
  tasks: Array<{
    title: string;
    status: string;
    priority_label: string;
    due_date?: string;
    source: string;
  }>;
  user_name: string;
}

interface AiRiskRequest {
  tasks: Array<{
    id: string;
    title: string;
    status: string;
    priority_score: number;
    due_date?: string;
    created_at: string;
    updated_at: string;
  }>;
  total_open: number;
}

async function aiRequest(endpoint: string, body: unknown) {
  try {
    const res = await fetch(`${config.aiServiceUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error(`AI service error: ${res.status} ${res.statusText}`);
      return null;
    }
    return await res.json();
  } catch (error: any) {
    if (error.cause?.code === 'ECONNREFUSED' || error.code === 'ECONNREFUSED') {
      console.warn(`AI service unreachable (${endpoint}): Connection refused. Is the AI service running on localhost:8000?`);
    } else {
      console.error(`AI service error (${endpoint}):`, error.message || error);
    }
    return null;
  }
}

export const aiClient = {
  analyze: (data: AiAnalyzeRequest) => aiRequest('/analyze', data),
  extract: (data: AiExtractRequest) => aiRequest('/extract', data),
  prioritize: (data: AiPrioritizeRequest) => aiRequest('/prioritize', data),
  detectDuplicates: (data: AiDuplicateRequest) => aiRequest('/detect-duplicates', data),
  generateBrief: (data: AiBriefRequest) => aiRequest('/generate-brief', data),
  predictRisk: (data: AiRiskRequest) => aiRequest('/predict-risk', data),
};
