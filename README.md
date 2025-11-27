# Azure DevOps ↔ Backlog.md Sync

CLI tool to synchronize work items from Azure DevOps with Backlog.md local projects.

## Features

- 📥 **Import** work items from Azure DevOps → Create Backlog.md tasks
- 📤 **Export** Backlog.md tasks → Update Azure DevOps work items
- 🔄 **Sync** bidirectionally between both systems
- 🗂️ Automatic conversion of fields:
  - Title, Description, Status, Priority
  - Acceptance Criteria, Tags/Labels
  - Assignees, Creation/Update dates
  - Implementation Plan & Notes

## Installation

### Prerequisites
- Node.js 18+ or Bun
- Azure DevOps account with Personal Access Token (PAT)
- Backlog.md project initialized

### Install as CLI Tool

```bash
# Clone this repo
git clone <repo-url> azure-backlog-sync
cd azure-backlog-sync

# Install dependencies
bun install

# Make CLI executable
chmod +x bin/cli.ts

# Create symbolic link (optional, for global access)
bun link
```

Or install directly in your Backlog.md project:

```bash
# Copy to your project
cp -r azure-backlog-sync /path/to/your/backlog-project/

# Or as a git submodule
git submodule add <repo-url> tools/azure-backlog-sync
```

## Setup

### 1. Create Azure DevOps Personal Access Token

1. Go to https://dev.azure.com/{organization}/_usersSettings/tokens
2. Click "New Token"
3. Set scope to include:
   - Work Items (Read & Write)
   - Code (optional, for branch info)
4. Copy the token

### 2. Initialize Configuration

```bash
azure-backlog-sync setup

# Or manually create azure-backlog-sync.json:
cat > azure-backlog-sync.json << 'EOF'
{
  "azure": {
    "organization": "your-org",
    "project": "your-project",
    "personalAccessToken": "your-pat"
  },
  "backlog": {
    "projectRoot": "."
  }
}
EOF
```

⚠️ **IMPORTANT**: Add `azure-backlog-sync.json` to `.gitignore`!

```bash
echo "azure-backlog-sync.json" >> .gitignore
```

## Usage

### Import Work Item from Azure → Backlog

```bash
# Import a specific work item
azure-backlog-sync import 123

# Force overwrite if task already exists
azure-backlog-sync import 123 --force
```

**Output:**
- Creates new task with ID `task-{next-number}`
- Imports title, description, acceptance criteria
- Maps Azure state to Backlog status
- Preserves priority, assignees, tags

### Export Task from Backlog → Azure

```bash
# Export a task and update Azure work item
azure-backlog-sync export task-42 123
```

**Maps to Azure:**
- Backlog task title → Work Item title
- Description + Implementation Plan + Notes → Work Item description
- Acceptance Criteria → AC field
- Status → State
- Priority → Priority field
- Tags → Tags

### Bidirectional Sync

```bash
# Sync from Backlog to Azure (default)
azure-backlog-sync sync task-42 123

# Sync from Azure to Backlog
azure-backlog-sync sync task-42 123 --direction azure-to-backlog
```

## Field Mapping

### Azure DevOps → Backlog.md

| Azure | Backlog.md |
|-------|-----------|
| `System.Title` | `title` |
| `System.State` | `status` |
| `System.Description` | `description` + `acceptanceCriteria` |
| `Microsoft.VSTS.Common.Priority` (1=high, 2=med, 3=low) | `priority` |
| `System.AssignedTo` | `assignee[]` |
| `System.Tags` | `labels[]` |
| `System.CreatedDate` | `createdDate` |
| `System.ChangedDate` | `updatedDate` |

### Backlog.md → Azure DevOps

| Backlog.md | Azure |
|-----------|-------|
| `title` | `System.Title` |
| `status` | `System.State` |
| `description` + sections | `System.Description` |
| `priority` | `Microsoft.VSTS.Common.Priority` |
| `assignee[0]` | `System.AssignedTo` |
| `labels[]` | `System.Tags` |

## Markdown Format

Tasks are stored in Backlog.md as markdown files with frontmatter:

```yaml
---
title: "Task Title"
status: "In Progress"
assignee: [user1, user2]
labels: [label1]
dependencies: [task-1, task-2]
createdDate: 2025-11-27 14:30
updatedDate: 2025-11-27 15:45
priority: high
---

## Description

Task description goes here...

## Acceptance Criteria

- Criterion 1
- Criterion 2
- Criterion 3

## Implementation Plan

1. Step 1
2. Step 2
3. Step 3

## Implementation Notes

Development notes and insights...
```

## Examples

### Example 1: Import Bug from Azure

```bash
# Bug ID 456 in Azure DevOps
azure-backlog-sync import 456

# Output:
# ✅ Task imported successfully!
# 📄 File: /path/to/backlog/tasks/task-42.md
# 📌 Task ID: task-42
# 📝 Title: Fix login button alignment
# 📊 Status: In Progress
```

### Example 2: Enrich Task and Sync Back

```bash
# 1. Import from Azure
azure-backlog-sync import 789

# 2. Edit the generated task-43.md locally
#    - Add implementation plan
#    - Add detailed acceptance criteria
#    - Add implementation notes

# 3. Sync back to Azure
azure-backlog-sync export task-43 789

# Azure work item now has all the rich content!
```

### Example 3: Bidirectional Workflow

```bash
# Initial import from Azure
azure-backlog-sync import 100

# Work on task locally
vim backlog/tasks/task-44.md

# Sync any Azure updates before continuing
azure-backlog-sync sync task-44 100 --direction azure-to-backlog

# Update Backlog with local changes
azure-backlog-sync sync task-44 100 --direction backlog-to-azure
```

## Troubleshooting

### "Configuration file not found"

Create `azure-backlog-sync.json` in your project root:

```bash
azure-backlog-sync setup
```

### "Failed to fetch work item: 401"

Your PAT is invalid or expired:
1. Generate a new PAT in Azure DevOps
2. Update `azure-backlog-sync.json`

### "Task not found in Backlog"

Verify the task ID matches the filename in `backlog/tasks/`:

```bash
# List all tasks
ls backlog/tasks/
```

### Status Mapping Issues

Azure and Backlog may have different status names. Adjust mapping in `src/mapper.ts`:

```typescript
private mapAzureStateToBlogStatus(azureState: string): string {
  // Add your custom mappings here
}
```

## Development

```bash
# Install dependencies
bun install

# Run CLI in dev mode
bun run bin/cli.ts --help

# Test import
bun run bin/cli.ts import 123

# Build distribution
bun run build
```

## Acknowledgments

This project integrates with and extends the capabilities of **[Backlog.md](https://github.com/MrLesk/Backlog.md)**, an excellent project management tool created by [MrLesk](https://github.com/MrLesk).

Azure Backlog Sync respects the MIT license of Backlog.md and maintains compatibility with its task format and ecosystem.

## License

MIT

This project is released under the MIT License. See the [LICENSE](LICENSE) file for full details.

### Attribution

- **Backlog.md** - https://github.com/MrLesk/Backlog.md (MIT License)
  - Project management via CLI with markdown-based task tracking
  - YAML frontmatter format for task metadata
  - Provides the task format that Azure Backlog Sync integrates with

## Contributing

Contributions welcome! Please:
1. Fork the repo
2. Create a feature branch
3. Test thoroughly
4. Submit a PR

## Support

For issues or questions:
- Check the examples in `/examples`
- Review field mapping in `/src/mapper.ts`
- Check Azure DevOps API docs: https://docs.microsoft.com/en-us/rest/api/azure/devops/
