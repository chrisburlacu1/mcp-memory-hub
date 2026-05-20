import os from "os";
import path from "path";
import crypto from "crypto";
import Database from "better-sqlite3";
import { MemoryNode } from "../types.js";

export class StorageService {
  private readonly dbPath: string;
  private readonly db: Database.Database;

  constructor() {
    const userHome = os.homedir();
    this.dbPath = path.join(userHome, ".sosh-global-memory.db");

    try {
      this.db = new Database(this.dbPath);
      this.db.pragma("journal_mode = WAL");
      this.initializeDatabase();
      this.setupLifecycleHooks();
      console.error(`[Memory Storage] Connected to SQLite database successfully at: ${this.dbPath}`);
    } catch (error: any) {
      console.error(`[Memory Storage] Failed to initialize SQLite database: ${error.message}`);
      throw new Error(`Database initialization failed: ${error.message}`);
    }
  }

  private initializeDatabase(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS global_insights (
        id TEXT PRIMARY KEY,
        repo_name TEXT NOT NULL,
        category TEXT NOT NULL,
        insight TEXT NOT NULL,
        code_snippet TEXT,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_repo_category ON global_insights (repo_name, category);
    `);
  }

  private setupLifecycleHooks(): void {
    const cleanup = () => {
      try {
        this.db.close();
        console.error("[Memory Storage] SQLite connection closed cleanly.");
      } catch (err: any) {
        // Ignored
      }
    };

    process.on("exit", cleanup);
    process.on("SIGINT", () => {
      cleanup();
      process.exit(0);
    });
    process.on("SIGTERM", () => {
      cleanup();
      process.exit(0);
    });
  }

  async storeInsight(
    repoName: string,
    category: string,
    insight: string,
    codeSnippet?: string
  ): Promise<MemoryNode> {
    const node: MemoryNode = {
      id: crypto.randomUUID(),
      repoName,
      category,
      insight,
      codeSnippet,
      createdAt: new Date().toISOString()
    };

    try {
      const stmt = this.db.prepare(`
        INSERT INTO global_insights (id, repo_name, category, insight, code_snippet, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        node.id,
        node.repoName,
        node.category,
        node.insight,
        node.codeSnippet || null,
        node.createdAt
      );

      console.error(`[Memory Storage] Stored global SQLite insight under category: ${category} for repo: ${repoName}`);
      return node;
    } catch (error: any) {
      console.error(`[Memory Storage] Insert failed: ${error.message}`);
      throw new Error(`Failed to insert global memory: ${error.message}`);
    }
  }

  async searchInsights(query: string, repoFilter?: string): Promise<MemoryNode[]> {
    try {
      const tokens = query
        .toLowerCase()
        .split(/\s+/)
        .filter(t => t.length > 0);

      if (tokens.length === 0) {
        return [];
      }

      let sql = `
        SELECT 
          id, 
          repo_name AS repoName, 
          category, 
          insight, 
          code_snippet AS codeSnippet, 
          created_at AS createdAt
        FROM global_insights
        WHERE 1=1
      `;
      const params: string[] = [];

      if (repoFilter) {
        sql += ` AND LOWER(repo_name) = ?`;
        params.push(repoFilter.toLowerCase());
      }

      tokens.forEach(token => {
        sql += ` AND (
          LOWER(repo_name) LIKE ? OR
          LOWER(category) LIKE ? OR
          LOWER(insight) LIKE ? OR
          LOWER(code_snippet) LIKE ?
        )`;
        const likePattern = `%${token}%`;
        params.push(likePattern, likePattern, likePattern, likePattern);
      });

      const stmt = this.db.prepare(sql);
      const rows = stmt.all(...params) as any[];

      return rows.map(row => ({
        id: row.id,
        repoName: row.repoName,
        category: row.category,
        insight: row.insight,
        codeSnippet: row.codeSnippet || undefined,
        createdAt: row.createdAt
      }));
    } catch (error: any) {
      console.error(`[Memory Storage] Search failed: ${error.message}`);
      throw new Error(`Failed to search insights: ${error.message}`);
    }
  }

  async listAllKnownRepos(): Promise<{ repoName: string; count: number }[]> {
    try {
      const stmt = this.db.prepare(`
        SELECT repo_name AS repoName, COUNT(*) AS count
        FROM global_insights
        GROUP BY repo_name
        ORDER BY count DESC, repo_name ASC
      `);

      const rows = stmt.all() as any[];
      return rows.map(row => ({
        repoName: row.repoName,
        count: Number(row.count)
      }));
    } catch (error: any) {
      console.error(`[Memory Storage] Group listing failed: ${error.message}`);
      throw new Error(`Failed to list unique repositories: ${error.message}`);
    }
  }
}
