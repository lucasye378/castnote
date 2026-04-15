import { NextRequest, NextResponse } from 'next/server';
import { transcribeAudio } from '@/lib/whisper';

export const runtime = 'nodejs';
export const maxDuration = 120;

const ALLOWED_TYPES = new Set([
  'audio/mpeg',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mp3',
]);
const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid multipart form data' },
      { status: 400 },
    );
  }

  const file = formData.get('file');
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: 'No file provided. Send a "file" field.' },
      { status: 400 },
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        success: false,
        error: `Unsupported file type "${file.type}". Use mp3 or m4a.`,
      },
      { status: 415 },
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { success: false, error: 'File exceeds 100 MB limit.' },
      { status: 413 },
    );
  }

  try {
    const result = await transcribeAudio(file);
    return NextResponse.json({ success: true, transcript: result.text });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Transcription failed';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
