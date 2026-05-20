import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { StoreInsightInputSchema, SearchInsightsInputSchema } from "../schemas/insight.js";
import { StorageService } from "../services/storage.js";

export function registerInsightTools(server: McpServer, storage: StorageService): void {
  
  server.registerTool(
    "global_memory_store_insight",
    {
      title: "Store Global Insight",
      description: "Appends a newly discovered piece of codebase wisdom or design pattern to the database.",
      inputSchema: StoreInsightInputSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false
      }
    },
    async (params) => {
      try {
        const node = await storage.storeInsight(
          params.repoName,
          params.category,
          params.insight,
          params.codeSnippet
        );
        
        const markdown = [
          `### ✅ Global Insight Stored Successfully`,
          `- **ID**: \`${node.id}\``,
          `- **Repository**: \`${node.repoName}\``,
          `- **Category**: \`${node.category}\``,
          `- **Stored At**: \`${node.createdAt}\``,
          ``,
          `#### Insight:`,
          `> ${node.insight.replace(/\n/g, "\n> ")}`,
          node.codeSnippet ? `\n#### Code Snippet:\n\`\`\`\n${node.codeSnippet}\n\`\`\`` : ""
        ].join("\n");

        return {
          content: [{ type: "text", text: markdown }],
          structuredContent: node
        };
      } catch (error: any) {
        console.error(`[Error] global_memory_store_insight failed: ${error.message}`);
        return {
          content: [{ type: "text", text: `Error: Failed to store insight: ${error.message}` }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    "global_memory_search_insights",
    {
      title: "Search Global Insights",
      description: "Performs a token-optimized, case-insensitive substring match across the global memory fields. If 'repoFilter' is present, bounds the search scope strictly to that codebase; otherwise, searches cross-project globally.",
      inputSchema: SearchInsightsInputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async (params) => {
      try {
        const results = await storage.searchInsights(params.query, params.repoFilter);

        if (results.length === 0) {
          let emptyMessage = `No global insights found matching query: "${params.query}"`;
          if (params.repoFilter) {
            emptyMessage += ` within repository: "${params.repoFilter}"`;
          }
          return {
            content: [{ type: "text", text: emptyMessage }],
            structuredContent: { results: [] }
          };
        }

        const markdown = [
          `## 🔍 Search Results for "${params.query}"` + (params.repoFilter ? ` in repo "${params.repoFilter}"` : ""),
          `Found **${results.length}** match${results.length === 1 ? "" : "es"}:`,
          ""
        ];

        results.forEach((node, index) => {
          markdown.push(`### ${index + 1}. [${node.category}] in \`${node.repoName}\``);
          markdown.push(`- **ID**: \`${node.id}\``);
          markdown.push(`- **Created**: \`${node.createdAt}\``);
          markdown.push(``);
          markdown.push(`#### Insight:`);
          markdown.push(`> ${node.insight.replace(/\n/g, "\n> ")}`);
          if (node.codeSnippet) {
            markdown.push(``);
            markdown.push(`#### Code Snippet:`);
            markdown.push(`\`\`\`\n${node.codeSnippet}\n\`\`\``);
          }
          markdown.push("\n---");
        });

        return {
          content: [{ type: "text", text: markdown.join("\n") }],
          structuredContent: { results }
        };
      } catch (error: any) {
        console.error(`[Error] global_memory_search_insights failed: ${error.message}`);
        return {
          content: [{ type: "text", text: `Error: Failed to search insights: ${error.message}` }],
          isError: true
        };
      }
    }
  );

  server.registerTool(
    "global_memory_list_repos",
    {
      title: "List All Known Repositories",
      description: "Scans the global database, identifies unique 'repoName' frequencies, and returns a clean summary list of every codebase previously interacted with alongside its respective insight counts.",
      inputSchema: z.object({}).strict(),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async () => {
      try {
        const repos = await storage.listAllKnownRepos();

        if (repos.length === 0) {
          return {
            content: [{ type: "text", text: "No codebase memories have been stored yet. The global memory hub is currently empty." }],
            structuredContent: { repos: [] }
          };
        }

        const markdown = [
          `## 🗃️ Known Codebases Summary`,
          `The global memory hub currently tracks **${repos.length}** codebase${repos.length === 1 ? "" : "s"}:`,
          "",
          `| Repository Name | Insight Count |`,
          `| :--- | :---: |`
        ];

        repos.forEach(repo => {
          markdown.push(`| \`${repo.repoName}\` | ${repo.count} |`);
        });

        return {
          content: [{ type: "text", text: markdown.join("\n") }],
          structuredContent: { repos }
        };
      } catch (error: any) {
        console.error(`[Error] global_memory_list_repos failed: ${error.message}`);
        return {
          content: [{ type: "text", text: `Error: Failed to list known repositories: ${error.message}` }],
          isError: true
        };
      }
    }
  );
}
