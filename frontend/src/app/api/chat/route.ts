const API = process.env.API_URL!

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const upstream = await fetch(`${API}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!upstream.ok) {
      const text = await upstream.text().catch(() => 'Upstream error')
      return new Response(text, { status: upstream.status })
    }
    // Pipe the stream directly through — no buffering
    return new Response(upstream.body, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Upstream error'
    return new Response(msg, { status: 502 })
  }
}
