import { NextResponse } from 'next/server'

const API = process.env.API_URL!

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const upstream = await fetch(`${API}/compose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await upstream.json()
    return NextResponse.json(data, { status: upstream.status })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Upstream error'
    return NextResponse.json({ error: msg }, { status: 502 })
  }
}
