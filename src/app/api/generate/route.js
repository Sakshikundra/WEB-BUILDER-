import anthropic from '@/lib/anthropic';

export async function POST(req) {
  try {
    const { systemPrompt, userPrompt } = await req.json();

    if (!userPrompt) {
      return Response.json({ error: 'userPrompt is required' }, { status: 400 });
    }

    const stream = await anthropic.messages.stream({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 8192,
      system: systemPrompt || '',
      messages: [{ role: 'user', content: userPrompt }],
    });

    const readableStream = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta?.type === 'text_delta'
          ) {
            controller.enqueue(new TextEncoder().encode(chunk.delta.text));
          }
        }
        controller.close();
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (err) {
    console.error('[/api/generate] Error:', err);
    return Response.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}