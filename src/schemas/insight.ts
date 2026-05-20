import { z } from "zod";

export const StoreInsightInputSchema = z.object({
  repoName: z.string()
    .min(1, "Repository name must be at least 1 character long")
    .max(100, "Repository name must not exceed 100 characters")
    .describe("The folder name or workspace slug where the tribal knowledge was discovered"),
  category: z.string()
    .min(1, "Category must be at least 1 character long")
    .max(50, "Category must not exceed 50 characters")
    .describe("Domain domain string, e.g., 'auth', 'database', 'routing'"),
  insight: z.string()
    .min(5, "Insight must be descriptive and at least 5 characters long")
    .describe("The dense technical explanation of architectural rules or system behaviors"),
  codeSnippet: z.string()
    .optional()
    .describe("Optional valid configuration text or boilerplate code relating to the insight")
}).strict();

export type StoreInsightInput = z.infer<typeof StoreInsightInputSchema>;

export const SearchInsightsInputSchema = z.object({
  query: z.string()
    .min(1, "Search query must be at least 1 character long")
    .describe("The search term or tokens to match against memory fields"),
  repoFilter: z.string()
    .optional()
    .describe("Optional codebase name to strictly bound the search scope to")
}).strict();

export type SearchInsightsInput = z.infer<typeof SearchInsightsInputSchema>;
