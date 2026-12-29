import { AsyncLocalStorage } from 'async_hooks';

import type { OpenAIClient } from '@langchain/openai';

export interface OpenAIAnswer {
  completion: OpenAIClient.ChatCompletion;
  duration: number;
  receivedAt: number;
}

export type PendingAnswer = Promise<OpenAIAnswer | undefined>;

const answersOfCall = new AsyncLocalStorage<PendingAnswer[]>();

async function readAnswer(
  request: Promise<Response>,
  startTime: number
): PendingAnswer {
  try {
    const response = await request;
    if (!response.ok) return undefined;
    const completion = (await response
      .clone()
      .json()) as OpenAIClient.ChatCompletion;
    const receivedAt = Date.now();
    return { completion, duration: receivedAt - startTime, receivedAt };
  } catch {
    return undefined;
  }
}

export const fetchAndKeepAnswer: typeof fetch = (input, init) => {
  const startTime = Date.now();
  const request = fetch(input, init);
  answersOfCall.getStore()?.push(readAnswer(request, startTime));
  return request;
};

export function keepAnswers<T>(
  answers: PendingAnswer[],
  call: () => Promise<T>
): Promise<T> {
  return answersOfCall.run(answers, call);
}
