#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StorageService } from "./services/storage.js";
import { registerInsightTools } from "./tools/insight.js";

const storage = new StorageService();

const server = new McpServer({
  name: "global-memory-hub-mcp-server",
  version: "1.0.0"
});

registerInsightTools(server, storage);

async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[Memory Hub] MCP global-memory-hub server is running via stdio");
}

run().catch(error => {
  console.error("[Memory Hub] Critical server initialization error:", error);
  process.exit(1);
});
