import { LLMProvider } from './types';

export class NoOpLLMProvider implements LLMProvider {
  async complete(_prompt: string): Promise<string> {
    return '';
  }

  async completeJson<T = unknown>(): Promise<T> {
    return {} as T;
  }
}
