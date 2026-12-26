export const config = {
  runtime: 'nodejs',
}

export async function GET(): Promise<Response> {
  return Response.json({ status: 'ok', service: 'botnist-back-office-audit' })
}