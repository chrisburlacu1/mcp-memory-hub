# Cross-Repository Global Knowledge Hub MCP Server (`global-memory-hub-mcp-server`)

A Model Context Protocol (MCP) server implemented in Node.js and TypeScript, designed to act as a **Cross-Repository Global Knowledge Hub**. It allows LLM coding assistants to store, search, and aggregate tribal codebase knowledge, architectural rules, and recurring design patterns across various projects.

All insights are persisted centrally outside of individual project workspace scopes in an SQLite database at `~/.sosh-global-memory.db`, enabling seamless cross-project context sharing.

## 🚀 Key Features

1. **Global Storage Scope**: Retains codebase memories centrally in `~/.sosh-global-memory.db`, ensuring that tribal knowledge discovered in Repository A can be instantly searched and applied in Repository B.
2. **SQLite Performance & Transaction Safety**: Powered by `better-sqlite3` with Write-Ahead Logging (WAL) enabled, offering sub-millisecond query execution and natural ACID concurrency protection.
3. **Database-Level Optimized Search**: Dynamic SQL LIKE queries perform token-optimized, case-insensitive substring matching across all memory fields (Repository Name, Category, Insight content, and Code Snippets).
4. **Clean Summaries**: Group and summarize insight counts across all known codebase directories with native, high-performance database-level aggregation.
5. **Robust Stdio Channel**: Guaranteed "no `console.log`" isolation. All debug logs, errors, and system warnings are piped strictly to `console.error` to avoid corrupting the standard input/output JSON-RPC pipeline.

---

## 🛠️ Tools Reference

Exactly three high-fidelity tools are registered with Zod parameter validation:

### 1. `global_memory_store_insight`
Appends a newly discovered piece of codebase wisdom or design pattern to the database.
* **Parameters**:
  * `repoName` (string, required): The folder name or workspace slug where the tribal knowledge was discovered.
  * `category` (string, required): Domain category string, e.g., `'auth'`, `'database'`, `'routing'`.
  * `insight` (string, required): Dense technical explanation of architectural rules or system behaviors.
  * `codeSnippet` (string, optional): Valid configuration text or boilerplate code.

### 2. `global_memory_search_insights`
Performs a token-optimized, case-insensitive substring match across all global database fields.
* **Parameters**:
  * `query` (string, required): The search string/tokens to match.
  * `repoFilter` (string, optional): Codebase name to strictly bound search scope.

### 3. `global_memory_list_repos`
Scans the global SQLite database and summarizes all unique repositories alongside their insight counts.
* **Parameters**: None.

---

## 💻 Installation & Setup

### Prerequisites
- Node.js >= 18
- npm

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Build the TypeScript Server
```bash
npm run build
```

### 3. Run Locally
Test the server on the command-line via stdio:
```bash
npm start
```

---

## ⚙️ MCP Client Configuration

To hook up the Global Memory Hub to your favorite MCP Client (e.g., Claude Desktop, Cursor), add the following entry to your `mcpServers` settings configuration:

### Claude Desktop Configuration
Add this block to your `claude_desktop_config.json` (usually located at `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "global-memory-hub-mcp-server": {
      "command": "node",
      "args": ["C:/Users/Chris/projects/mcp-global-memory-hub/dist/index.js"]
    }
  }
}
```

---

## 📂 Architecture & Directory Layout

```
global-memory-hub-mcp-server/
├── package.json          # Node configuration & scripts
├── tsconfig.json         # TypeScript compiler configurations
├── README.md             # This document
├── src/
│   ├── index.ts          # Server entry point & tool registration
│   ├── types.ts          # Core TypeScript definitions
│   ├── schemas/
│   │   └── insight.ts    # Zod schemas
│   ├── tools/
│   │   └── insight.ts    # MCP tools
│   └── services/
│       └── storage.ts    # SQLite storage engine
└── dist/                 # Compiled JavaScript assets
```

## 📝 License
MIT
