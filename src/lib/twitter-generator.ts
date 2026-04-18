import OpenAI from 'openai';

const TWEET_COUNT = 10;

export interface TwitterThread {
  tweets: string[];
}

export async function generateTwitterThread(
  transcript: string,
): Promise<TwitterThread> {
  // Try MiniMax first (no additional key needed)
  const minimaxKey = process.env.MINIMAX_API_KEY;
  const minimaxBaseUrl = process.env.MINIMAX_BASE_URL || 'https://api.minimaxi.com/v1';

  if (minimaxKey) {
    try {
      const response = await fetch(`${minimaxBaseUrl}/text/chatcompletion_v2`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${minimaxKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.MINIMAX_MODEL || 'MiniMax-M2.7',
          messages: [
            {
              role: 'system',
              content: `You are transforming a podcast episode into a Twitter thread. The person who posted this podcast wants their listeners — and people who never heard it — to care about what was said.

IMPORTANT CONSTRAINT: Only use quotes, numbers, and facts that appear EXPLICITLY in the transcript below. Do NOT add any external statistics, facts, or claims that are not directly stated in the provided transcript. If the transcript doesn't say "70% of startups fail", do not write that. If it doesn't mention a specific number, do not invent one. When in doubt, paraphrase or omit — but never fabricate.`

Rules:
- Output exactly ${TWEET_COUNT} tweets
- Each tweet must be under 280 characters including the thread number
- Number each tweet as "1/${TWEET_COUNT}", "2/${TWEET_COUNT}", ... "${TWEET_COUNT}/${TWEET_COUNT}" at the START of each tweet
- Tweet 1: Lead with a specific claim, moment, or quote from the episode — not a rhetorical question or generic statement. It should sound like something a real person said in a real conversation.
- Tweets 2-${TWEET_COUNT - 1}: Each tweet should contain at least one specific detail — a quote, a number, a name, a concrete example from the podcast. Avoid generic summaries.
- Tweet ${TWEET_COUNT}: End with a thought that lingers, not a sales pitch. Could be a harder question, a paradox, or an unexpected connection.
- Voice: Write like someone who listened to this episode and is sharing what stuck with them. Conversational, direct, a little opinionated. NOT like a content team summarizing a blog post.
- What to avoid: filler phrases ("In today's episode", "Key takeaway", "Here's the thing"), generic motivational language, LinkedIn-style insights, hashtags unless they add meaning
- Pull actual quotes from the transcript when possible — word-for-word phrasing carries more credibility than paraphrasing
- Separate each tweet with a blank line
- Output ONLY the tweets, no extra commentary`,
            },
            {
              role: 'user',
              content: `Transform this podcast transcript into a ${TWEET_COUNT}-tweet Twitter thread:\n\n${transcript.slice(0, 6000)}`,
            },
          ],
          max_tokens: 1500,
          temperature: 0.8,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const raw = data?.choices?.[0]?.message?.content ?? '';
        if (raw) {
          const tweets = parseTweets(raw);
          return { tweets };
        }
      }
    } catch (err) {
      console.error('MiniMax generation failed, falling back to OpenAI:', err);
    }
  }

  // Fallback to OpenAI if MiniMax fails or key not configured
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('Neither MINIMAX_API_KEY nor OPENAI_API_KEY is configured');
  }

  const openai = new OpenAI({ apiKey });

  const systemPrompt = `You are transforming a podcast episode into a Twitter thread. The person who posted this podcast wants their listeners — and people who never heard it — to care about what was said.

IMPORTANT CONSTRAINT: Only use quotes, numbers, and facts that appear EXPLICITLY in the transcript below. Do NOT add any external statistics, facts, or claims that are not directly stated in the provided transcript. If the transcript doesn't say "70% of startups fail", do not write that. If it doesn't mention a specific number, do not invent one. When in doubt, paraphrase or omit — but never fabricate.`

Rules:
- Output exactly ${TWEET_COUNT} tweets
- Each tweet must be under 280 characters including the thread number
- Number each tweet as "1/${TWEET_COUNT}", "2/${TWEET_COUNT}", ... "${TWEET_COUNT}/${TWEET_COUNT}" at the START of each tweet
- Tweet 1: Lead with a specific claim, moment, or quote from the episode — not a rhetorical question or generic statement. It should sound like something a real person said in a real conversation.
- Tweets 2-${TWEET_COUNT - 1}: Each tweet should contain at least one specific detail — a quote, a number, a name, a concrete example from the podcast. Avoid generic summaries.
- Tweet ${TWEET_COUNT}: End with a thought that lingers, not a sales pitch. Could be a harder question, a paradox, or an unexpected connection.
- Voice: Write like someone who listened to this episode and is sharing what stuck with them. Conversational, direct, a little opinionated. NOT like a content team summarizing a blog post.
- What to avoid: filler phrases ("In today's episode", "Key takeaway", "Here's the thing"), generic motivational language, LinkedIn-style insights, hashtags unless they add meaning
- Pull actual quotes from the transcript when possible — word-for-word phrasing carries more credibility than paraphrasing
- Separate each tweet with a blank line
- Output ONLY the tweets, no extra commentary`;

  const userPrompt = `Transform this podcast transcript into a ${TWEET_COUNT}-tweet Twitter thread:\n\n${transcript.slice(0, 6000)}`;

  const openaiResponse = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    max_tokens: 1500,
    temperature: 0.8,
  });

  const raw = openaiResponse.choices[0]?.message?.content ?? '';

  if (!raw) {
    throw new Error('LLM returned empty response');
  }

  const tweets = parseTweets(raw);
  return { tweets };
}

function parseTweets(raw: string): string[] {
  const blocks = raw
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length >= TWEET_COUNT) {
    return blocks.slice(0, TWEET_COUNT);
  }

  const pattern = /(?=\d+\/\d+\s)/;
  const parts = raw
    .split(pattern)
    .map((t) => t.trim())
    .filter(Boolean);

  if (parts.length >= TWEET_COUNT) {
    return parts.slice(0, TWEET_COUNT);
  }

  return blocks.length > 0 ? blocks : [raw];
}
