import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { PRODUCT } from './config.js';
import { registerBaziTools } from './register.js';
import { registerFatepulseCommonTools } from './common.js';

export const server = new McpServer({
  name: `${PRODUCT.name} (BaZi)`,
  version: PRODUCT.version,
});

registerBaziTools(server);
registerFatepulseCommonTools(server);
