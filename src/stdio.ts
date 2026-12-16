#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { server } from './server.js';

try {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('FatePulse MCP server running on stdio.');
} catch (error) {
  console.error(`Failed to run FatePulse MCP server on stdio: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
