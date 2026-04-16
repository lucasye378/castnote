import OpenAI from 'openai';

export interface TranscriptionResult {
  text: string;
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(
  file: File,
): Promise<TranscriptionResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const response = await openai.audio.transcriptions.create({
    model: 'whisper-1',
    file: new File([buffer], file.name, { type: file.type }),
  });

  if (!response.text) {
    throw new Error('Whisper API returned empty transcription');
  }

  return { text: response.text };
}
