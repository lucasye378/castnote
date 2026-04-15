const MINIMAX_BASE_URL = process.env.MINIMAX_BASE_URL ?? 'https://api.minimaxi.com';
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;
const MINIMAX_MODEL = process.env.MINIMAX_MODEL ?? 'MiniMax-M2.7';

const TWEET_COUNT = 10;

export interface TwitterThread {
  tweets: string[];
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function generateTwitterThread(
  transcript: string,
): Promise<TwitterThread> {
  if (!MINIMAX_API_KEY) {
    throw new Error('MINIMAX_API_KEY is not configured');
  }

  const systemPrompt = `You are a social media expert who transforms podcast transcripts into compelling Twitter threads.

Rules:
- Output exactly ${TWEET_COUNT} tweets
- Each tweet must be under 280 characters including the thread number
- Number each tweet as "1/${TWEET_COUNT}", "2/${TWEET_COUNT}", ... "${TWEET_COUNT}/${TWEET_COUNT}" at the START of each tweet
- Tweet 1: A strong hook that makes people stop scrolling
- Tweets 2-${TWEET_COUNT - 1}: Cover the core insights from the podcast
- Tweet ${TWEET_COUNT}: A memorable conclusion or call-to-action
- Tone: Conversational and human, never robotic or generic
- Capture the speaker's authentic voice and perspective
- Separate each tweet with a blank line
- Output ONLY the tweets, no extra commentary`;

  const userPrompt = `Transform this podcast transcript into a ${TWEET_COUNT}-tweet Twitter thread:\n\n${transcript.slice(0, 6000)}`;

  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];

  const response = await fetch(
    `${MINIMAX_BASE_URL}/v1/text/chatcompletion_v2`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${MINIMAX_API_KEY}`,
      },
      body: JSON.stringify({
        model: MINIMAX_MODEL,
        messages,
        max_tokens: 1500,
        temperature: 0.8,
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `MiniMax LLM API error ${response.status}: ${errorText}`,
    );
  }

  const data = (await response.json()) as ChatCompletionResponse;
  const raw = data.choices?.[0]?.message?.content ?? '';

  if (!raw) {
    throw new Error('LLM returned empty response');
  }

  const tweets = parseTweets(raw);
  return { tweets };
}

function parseTweets(raw: string): string[] {
  // Split on blank lines between tweets, then clean up each tweet
  const blocks = raw
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  // If we got a clean split, return as-is (up to TWEET_COUNT)
  if (blocks.length >= TWEET_COUNT) {
    return blocks.slice(0, TWEET_COUNT);
  }

  // Fallback: split on tweet number pattern like "1/10", "2/10"
  const pattern = /(?=\d+\/\d+\s)/;
  const parts = raw
    .split(pattern)
    .map((t) => t.trim())
    .filter(Boolean);

  if (parts.length >= TWEET_COUNT) {
    return parts.slice(0, TWEET_COUNT);
  }

  // Return whatever we have
  return blocks.length > 0 ? blocks : [raw];
}
