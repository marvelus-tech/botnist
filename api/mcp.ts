import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { createBotnistMcpServer } from '../server/mcp/createBotnistMcpServer.js'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, mcp-session-id, Last-Event-ID, mcp-protocol-version, Authorization',
  'Access-Control-Expose-Headers': 'mcp-session-id, mcp-protocol-version',
}

export const config = {
  runtime: 'nodejs',
  maxDuration: 30,
}

async function handleMcp(request: Request): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport()
  const server = createBotnistMcpServer()
  await server.connect(transport)
  const response = await transport.handleRequest(request)
  for (const [key, value] of Object.entries(corsHeaders)) {
    response.headers.set(key, value)
  }
  return response
}

export async function OPTIONS(): Promise<Response> {
  return new Response(null, { status: 204, headers: corsHeaders })
}

export async function GET(request: Request): Promise<Response> {
  return handleMcp(request)
}

export async function POST(request: Request): Promise<Response> {
  return handleMcp(request)
}

export async function DELETE(request: Request): Promise<Response> {
  return handleMcp(request)
}