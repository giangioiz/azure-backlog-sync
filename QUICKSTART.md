# Quick Start Guide

Get syncing in 5 minutes!

## 1. Install

```bash
# Copy to your Backlog.md project or use globally
git clone <repo-url>
cd azure-backlog-sync
bun install
```

## 2. Get Azure PAT

1. Go to https://dev.azure.com/{org}/_usersSettings/tokens
2. Create new token with "Work Items: Read & Write" scope
3. Copy the token

## 3. Configure

```bash
bun run bin/cli.ts setup

# Follow prompts:
# - Organization: myorg
# - Project: myproject
# - PAT: paste-your-token
```

This creates `azure-backlog-sync.json` (add to .gitignore!)

## 4. Import Your First Work Item

```bash
# Replace 123 with your work item ID
bun run bin/cli.ts import 123

# You should see:
# ✅ Task imported successfully!
# 📄 File: ./backlog/tasks/task-42.md
# 📌 Task ID: task-42
```

## 5. Enrich Locally

Edit the created task file in your Backlog.md:

```bash
vim backlog/tasks/task-42.md
```

Add:
- Detailed implementation plan
- Acceptance criteria
- Implementation notes

## 6. Sync Back to Azure

```bash
bun run bin/cli.ts export task-42 123
```

Your Azure work item now has all the rich content!

## Common Commands

```bash
# Import from Azure
bun run bin/cli.ts import 456

# Export to Azure
bun run bin/cli.ts export task-42 456

# Sync bidirectionally (Backlog → Azure)
bun run bin/cli.ts sync task-42 456

# Sync from Azure → Backlog
bun run bin/cli.ts sync task-42 456 --direction azure-to-backlog
```

## Workflow Example

```bash
# 1. See bug in Azure DevOps (ID: 789)
# 2. Import it locally
bun run bin/cli.ts import 789

# 3. Edit task-43.md with implementation details
vim backlog/tasks/task-43.md

# 4. Sync back to Azure
bun run bin/cli.ts export task-43 789

# 5. Your team sees updated requirements in Azure! ✨
```

## Next Steps

- Read full docs in [README.md](./README.md)
- Check field mapping in [src/mapper.ts](./src/mapper.ts)
- View example task in [examples/example-task.md](./examples/example-task.md)
- Contribute improvements! See [CONTRIBUTING.md](./CONTRIBUTING.md)

---

Need help? Check troubleshooting in README.md or open an issue!
