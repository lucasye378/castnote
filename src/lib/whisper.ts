const MINIMAX_BASE_URL = process.env.MINIMAX_BASE_URL ?? 'https://api.minimaxi.com';
const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY;

export interface TranscriptionResult {
  text: string;
}

export async function transcribeAudio(
  file: File,
): Promise<TranscriptionResult> {
  if (!MINIMAX_API_KEY) {
    throw new Error('MINIMAX_API_KEY is not configured');
  }

  const form = new FormData();
  form.append('file', file);
  form.append('model', 'whisper-1');

  const response = await fetch(
    `${MINIMAX_BASE_URL}/v1/audio/transcriptions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${MINIMAX_API_KEY}`,
      },
      body: form,
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Whisper API error ${response.status}: ${errorText}`,
    );
  }

  const data = (await response.json()) as { text?: string };

  if (!data.text) {
    throw new Error('Whisper API returned empty transcription');
  }

  return { text: data.text };
}
