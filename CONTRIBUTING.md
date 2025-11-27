# Contributing to Azure Backlog Sync

Thank you for your interest in contributing! Here's how to get started.

## Development Setup

```bash
# Clone the repo
git clone <repo-url>
cd azure-backlog-sync

# Install dependencies
bun install

# Create your config
cp examples/azure-backlog-sync.example.json azure-backlog-sync.json
# Edit with your Azure DevOps credentials
```

## Code Structure

```
src/
├── types.ts           # TypeScript interfaces
├── azure-client.ts    # Azure DevOps API wrapper
├── backlog-client.ts  # Backlog.md file operations
└── mapper.ts          # Format conversion logic

bin/
└── cli.ts            # CLI commands

tests/                # Test files
examples/             # Example configurations
```

## Making Changes

### Adding a New Feature

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Implement the feature
3. Add tests if applicable
4. Run linting: `bun run lint`
5. Format code: `bun run format`
6. Commit with clear message: `git commit -m "feat: description"`
7. Push and create a PR

### Modifying Field Mapping

Edit `src/mapper.ts` to change how fields are converted between Azure and Backlog:

```typescript
// Example: Add custom status mapping
private mapAzureStateToBlogStatus(azureState: string): string {
  switch (azureState.toLowerCase()) {
    case "ready":
      return "To Do";
    case "active":
      return "In Progress";
    // ... more mappings
  }
}
```

### Adding New Commands

Edit `bin/cli.ts` to add new CLI commands:

```typescript
program
  .command("my-command <arg>")
  .description("Description of what it does")
  .option("--option", "Optional flag")
  .action(handleMyCommand);

async function handleMyCommand(arg: string, options: Record<string, unknown>) {
  // Implementation
}
```

## Testing

```bash
# Run all tests
bun test

# Test a specific file
bun test src/mapper.ts

# Run with watch mode
bun test --watch
```

## Code Style

- Use TypeScript for type safety
- Follow Biome linting rules
- Use tabs for indentation
- Max line width: 100 characters
- Format before committing: `bun run format`

## Commit Message Format

```
type(scope): description

- Detailed explanation
- Another point if needed

Fixes #123
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

## Testing with Your Own Azure DevOps

1. Create a test work item in Azure DevOps
2. Note its ID
3. Create `azure-backlog-sync.json` with your credentials
4. Test import: `bun run bin/cli.ts import <id>`
5. Make local edits to the created task
6. Test export: `bun run bin/cli.ts export task-X <id>`
7. Verify updates in Azure DevOps web interface

## Pull Request Process

1. Update README.md if adding new features
2. Add tests for new functionality
3. Ensure all tests pass: `bun test`
4. Ensure code is formatted: `bun run format`
5. Write clear PR description explaining what changed and why
6. Link any related issues

## Reporting Bugs

Include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Your environment (OS, Node/Bun version)
- Relevant configuration (without sensitive data)

## Questions?

Open an issue or discussion in the repository!
