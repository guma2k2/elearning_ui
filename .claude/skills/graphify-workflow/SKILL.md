---
name: graphify-workflow
description: >-
  Workflow for querying and maintaining the repository knowledge graph
  (graphify-out/graph.json and graphify-out/GRAPH_REPORT.md). Use before broad
  codebase searches, when tracing cross-module architecture or refactoring
  blast radius, and to incrementally update the graph after structural changes.
---

# Graphify Knowledge Graph Workflow

Use the project's pre-built knowledge graph to navigate architecture, cross-file dependencies, and refactoring impact without wasting context on broad file scans.

## Step 1: Check Graph Availability

Confirm `graphify-out/graph.json` exists in the repository root. If it does not exist, build it first using `/graphify`.

## Step 2: Query Before Broad Searching

Use `graphify` for architectural, cross-layer, and blast-radius questions:

- **Broad context / architecture (BFS):**
  ```bash
  graphify query "<question>"
  ```
- **Trace a specific execution or data path (DFS):**
  ```bash
  graphify query "<question>" --dfs
  ```
- **Cap output size when context is tight:**
  ```bash
  graphify query "<question>" --budget 1500
  ```
- **Shortest path between two concepts/modules:**
  ```bash
  graphify path "<NodeA>" "<NodeB>"
  ```
- **Explain a single node and its neighbors:**
  ```bash
  graphify explain "<Symbol>"
  ```

*Note:* For a single targeted symbol lookup ("where is `X` defined"), direct text search + reading the file is faster. Use `graphify` when the question spans multiple files, communities, or docs-to-code links.

## Step 3: Check Blast Radius Before Refactoring

Before splitting or modifying high-fan-in files (e.g., `ProjectDetailPage()`, `failAction()`, `apiRequest()`), inspect [GRAPH_REPORT.md](../../../graphify-out/GRAPH_REPORT.md) for:
- **God Nodes** (most connected abstractions)
- **Communities** (module clusters & cohesion scores)
- **Surprising Connections** (non-obvious cross-boundary links)

## Step 4: Verify in Source

Treat graph results as a map, not proof. Always open the cited `source_file` and `source_location` to verify exact behavior before editing code, and never invent edges or facts not observed in graph output or source files.

## Step 5: Keep the Graph Fresh

After adding/removing files or making significant structural refactors:
- Incremental update (new/changed files): `graphify update` (or `/graphify --update`)
- Full rebuild after deletions: `/graphify --force`
