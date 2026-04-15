import { NextRequest, NextResponse } from 'next/server';
import { generateTwitterThread } from '@/lib/twitter-generator';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON body' },
      { status: 400 },
    );
  }

  if (
    !body ||
    typeof body !== 'object' ||
    !('transcript' in body) ||
    typeof (body as Record<string, unknown>).transcript !== 'string'
  ) {
    return NextResponse.json(
      { success: false, error: '"transcript" string field is required' },
      { status: 400 },
    );
  }

  const transcript = ((body as Record<string, unknown>).transcript as string).trim();

  if (!transcript) {
    return NextResponse.json(
      { success: false, error: '"transcript" must not be empty' },
      { status: 400 },
    );
  }

  try {
    const thread = await generateTwitterThread(transcript);
    return NextResponse.json({ success: true, tweets: thread.tweets });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Thread generation failed';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
