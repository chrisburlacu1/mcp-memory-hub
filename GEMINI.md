# GEMINI.md - Developer & Model Instructions

Welcome, Gemini coding assistant! This document serves as the persistent system memory and architectural overview for the **Cross-Repository Global Knowledge Hub MCP Server** (`global-memory-hub-mcp-server`).

## 🧠 System Architecture Overview

This server functions as a centralized repository memory for storing codebase insights cross-project.

### Key Architectural Safeguards
1. **SQLite Database Storage**:
   - Transitioned from a flat JSON array file to a robust transactional SQLite database at `~/.sosh-global-memory.db` (which resolves to `C:\Users\<Name>\.sosh-global-memory.db` on Windows) for highly performant and secure persistence.
2. **ACID Transaction Safety**:
   - Operates synchronously inside a high-speed engine using `better-sqlite3`.
   - Enabled Write-Ahead Logging (WAL) mode (`db.pragma('journal_mode = WAL')`) to provide massive execution speeds and safe, crash-resilient transactional integrity natively.
3. **Automated Connection Cleanup**:
   - Subscribes to process termination events (`exit`, `SIGINT`, `SIGTERM`) to cleanly close database file handles and flush all outstanding SQLite cache changes on shutdown.
4. **No stdout Pollution**:
   - MCP servers communicate via JSON-RPC over `stdin` and `stdout`.
   - Never use `console.log()` anywhere in the logic pipeline.
   - Always log warnings, debug trace, and errors to `console.error()`.

---

## 🛠️ Development & Command Index

### Build Command
Compile the TypeScript code to ES Modules (ES2022 / Node16):
```bash
npm run build
```

### Dev Mode (Auto Rebuild)
Runs the server with hot-reloading:
```bash
npm run dev
```

### Clean Build Output
```bash
npm run clean
```

---

## 📋 Zod Parameter Validation Reference

All parameters are strictly parsed using standard Zod schemas:
- `StoreInsightInputSchema`: Checks string bounds on `repoName`, `category`, and `insight`, and validates the optional `codeSnippet` field.
- `SearchInsightsInputSchema`: Performs tokenized matching based on query strings, supporting optional repository scoping via `repoFilter`.
- `global_memory_list_repos`: Utilizes `z.object({}).strict()` to guarantee no unexpected parameters are processed.

## 🤝 Next Steps for Future Assistants
- Keep all operations SQLite transactional and query-optimized.
- Ensure all search parameters are correctly tokenized and bound using dynamic parameterized SQL inputs to prevent SQL Injection.
- Direct all error tracking strictly to `console.error`.
