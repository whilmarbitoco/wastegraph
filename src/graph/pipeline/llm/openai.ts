import { LLMProvider } from './types';

export class OpenAICompatProvider implements LLMProvider {
  constructor(private readonly baseUrl: string, private readonly apiKey: string, private readonly model = 'gpt-4o-mini') {}

  async complete(prompt: string): Promise<string> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify({ model: this.model, messages: [{ role: 'user', content: prompt }] }),
    });

    if (!res.ok) throw new Error(`LLM request failed: ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? '';
  }

  async completeJson<T = unknown>(prompt: string): Promise<T> {
    const raw = await this.complete(prompt);
    try {
      return JSON.parse(raw) as T;
    } catch {
      return {} as T;
    }
  }
}
