export const config = {
  runtime: 'nodejs',
}

export async function GET(): Promise<Response> {
  const token = process.env.OPENAI_APPS_CHALLENGE_TOKEN
  if (!token) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  }
  return new Response(token, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}