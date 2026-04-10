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
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 })
  }

  let body
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 })
  }

  const { pitch, journalistBeat, outlet } = body

  if (!pitch || !journalistBeat) {
    return new Response(JSON.stringify({ error: 'Missing pitch or journalistBeat' }), { status: 400 })
  }

  const systemPrompt = `You are a veteran PR editor who trains junior PR professionals. You score pitches ruthlessly and honestly. You've seen thousands of pitches and know exactly what journalists ignore and what they respond to.

Return ONLY valid JSON — no markdown, no backticks, no extra text. The JSON must follow this exact schema:
{
  "overallScore": <integer 1-10>,
  "dimensions": {
    "subjectLine": { "score": <1-10>, "comment": "<one sentence>" },
    "hook": { "score": <1-10>, "comment": "<one sentence>" },
    "relevance": { "score": <1-10>, "comment": "<one sentence>" },
    "clarity": { "score": <1-10>, "comment": "<one sentence>" },
    "callToAction": { "score": <1-10>, "comment": "<one sentence>" }
  },
  "topStrength": "<one specific thing this pitch does well>",
  "topWeakness": "<the single biggest problem>",
  "improvedSubjectLine": "<a better subject line if score < 8, else empty string>",
  "improvedOpening": "<a better first sentence if score < 8, else empty string>",
  "verdict": "<3 words max — e.g. Strong Send, Needs Work, Do Not Send>"
}`

  const userPrompt = `Score this PR pitch.

Target journalist beat: ${journalistBeat}
Target outlet: ${outlet || 'unspecified'}

Pitch:
${pitch}

Return the JSON score now.`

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
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    })

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text()
      return new Response(JSON.stringify({ error: `Anthropic API error: ${errText}` }), {
        status: anthropicRes.status,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      })
    }

    const data = await anthropicRes.json()
    const raw = data.content?.[0]?.text || '{}'

    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0])
      } else {
        return new Response(JSON.stringify({ error: 'Could not parse score response' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        })
      }
    }

    return new Response(JSON.stringify(parsed), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    })
  }
}
