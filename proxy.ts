import { NextResponse, type NextRequest } from 'next/server'
import { timingSafeEqual } from 'node:crypto'

// The internal wiki sits behind a browser login (HTTP Basic auth). Set WIKI_USER and WIKI_PASSWORD;
// with either missing, nobody gets in.
export function proxy(req: NextRequest) {
  const user = process.env.WIKI_USER
  const pass = process.env.WIKI_PASSWORD
  const header = req.headers.get('authorization') ?? ''
  if (user && pass && header.startsWith('Basic ')) {
    const given = Buffer.from(header.slice(6), 'base64')
    const want = Buffer.from(`${user}:${pass}`)
    if (given.length === want.length && timingSafeEqual(given, want)) return NextResponse.next()
  }
  return new NextResponse('Login required.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="QUIQ Wiki", charset="UTF-8"', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

export const config = { matcher: ['/wiki', '/wiki/:path*'] }
