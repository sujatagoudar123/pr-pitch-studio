export const config = { runtime: 'edge' }

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { pressRelease, journalistName, journalistBeat, outlet, tone } = body

  if (!pressRelease || !journalistName || !journalistBeat) {
    return new Response(
      JSON.stringify({ error: 'Missing required fields: pressRelease, journalistName, journalistBeat' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const toneInstruction =
    tone === 'conversational'
      ? 'Write in a warm, conversational tone — like a peer reaching out, not a PR agency. Keep it human and direct.'
      : 'Write in a professional, polished tone — sharp, credible, and concise. This is a business communication.'

  const systemPrompt = `You are an elite PR pitch writer with 15 years of experience helping brands land coverage in top publications. You write pitches that journalists actually respond to — not generic templates. ${toneInstruction}

A great pitch has:
1. A subject line that is specific, timely, and under 9 words
2. A first line that immediately shows you know the journalist's beat
3. A clear "why now" hook — why does this story matter today?
4. One strong data point or compelling angle from the press release
5. A specific ask (interview, review copy, exclusive data)
6. A closing that respects the journalist's time

Output ONLY the pitch email in this exact format:
SUBJECT: [subject line here]

[email body here]

No preamble, no meta-commentary, no "Here's a pitch:" — just the email.`

  const userPrompt = `Write a personalized pitch email for this journalist:

Journalist: ${journalistName}
Outlet: ${outlet || 'their publication'}
Beat/Focus: ${journalistBeat}

Press Release:
${pressRelease}

Draft the pitch now.`

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        stream: true,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    })

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text()
      return new Response(JSON.stringify({ error: `Anthropic API error: ${errText}` }), {
        status: anthropicRes.status,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const transformStream = new TransformStream({
      async transform(chunk, controller) {
        const text = new TextDecoder().decode(chunk)
        const lines = text.split('\n').filter(Boolean)
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') return
            try {
              const parsed = JSON.parse(data)
              if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
                controller.enqueue(new TextEncoder().encode(parsed.delta.text))
              }
            } catch {}
          }
        }
      },
    })

    return new Response(anthropicRes.body.pipeThrough(transformStream), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
