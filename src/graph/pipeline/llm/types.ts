export interface LLMProvider {
  complete(prompt: string): Promise<string>;
  completeJson<T = unknown>(prompt: string): Promise<T>;
}

export interface LLMConfig {
  provider: LLMProvider;
}
