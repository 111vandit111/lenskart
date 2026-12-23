# CLAUDE.md

Guidance for Claude Code when working in this repository.

@AGENTS.md
@rules.md

`rules.md` holds the coding rules and is mandatory. This file covers how to work.

## Workflow

### Building or changing code: use agent-team
For any request that builds, adds, fixes, refactors or otherwise changes code, use the `buildsquad:agent-team` skill first. It sizes itself, so tiny edits use no sub-agents. If the skill isn't available in the session, say so and follow these rules by hand:

- **Size the work.** One trivial file: just edit it. Anything bigger: show a short plan and get approval before building.
- **Smallest change that completes the task.** No unrelated refactors or reformatting.
- **Check after each change** with `npm run lint`, `npm test` and `npm run build`. Fix failures before moving on.
- **Verify the changed behaviour**, including layout at mobile and desktop widths when UI changed.
- **Never commit.** No `git add`, `commit`, `push`, `reset`, `checkout`, `stash` or `rebase` unless the user explicitly asks. Finish by showing a proposed commit message.

### Exploring code: use the graph first
Before exploring existing code, query a knowledge graph instead of grepping around:

1. **codebase-memory-mcp**: `search_graph` to find symbols, `trace_path` for call chains, `get_code_snippet` for source, `get_architecture` for structure. Run `index_repository` first if the project isn't indexed.
2. **graphify**, which agent-team requires: `graphify query "<question>" --budget 1500`. Build the graph with `graphify update .` if `graphify-out/graph.json` is missing.

If neither is available, say so and use normal search. Reading configs, markdown and JSON directly is fine, and always read a file before editing it. Refresh the graph after adding or significantly restructuring code.

### Ask first
Get permission, with a reason, before:

- creating a new UI primitive that shadcn doesn't provide
- adding any library (say why it's needed, with pros and cons)
- using `useEffect`

## Commands

```bash
npm run dev      # Dev server at http://localhost:3000
npm run build    # Production build, includes type-checking
npm run lint     # ESLint
npm test         # Unit tests (Node's built-in runner, src/**/*.test.ts)
npm start        # Serve the production build
```

Tests import the file under test with a relative path and `.ts` extension, because Node does not resolve `@/`.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4
- Cache Components and Partial Prefetching are on in `next.config.ts`. Read the guides in `node_modules/next/dist/docs/` before writing data fetching or caching code.
- shadcn/ui, `base-nova` style, built on **Base UI, not Radix**. Don't copy Radix-only patterns such as `asChild`.
- Lucide icons

## Layout

- `src/app/`: routes, layouts, and `globals.css` (design tokens)
- `src/components/ui/`: shadcn components, added with `npx shadcn@latest add <name>`
- `src/components/`: shared app components
- `src/lib/utils.ts`: the `cn` class-name helper
- `@/` maps to `src/`
