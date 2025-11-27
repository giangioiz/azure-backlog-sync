# Installation Guide

Multiple ways to install and use Azure Backlog Sync in your Backlog.md projects.

## Option 1: Standalone Installation (Recommended)

Install as a standalone tool you can use across multiple projects.

```bash
# Clone the repo
git clone https://github.com/giangio/azure-backlog-sync.git
cd azure-backlog-sync

# Install dependencies
bun install

# Create a global symlink (optional)
bun link

# Now use from any directory
cd /path/to/your/backlog-project
azure-backlog-sync setup
azure-backlog-sync import 123
```

## Option 2: Git Submodule (Project-Specific)

Add as a git submodule within your Backlog.md project.

```bash
# In your Backlog.md project root
git submodule add https://github.com/giangio/azure-backlog-sync.git tools/azure-sync

# Initialize submodule
git submodule update --init --recursive

# Install dependencies
cd tools/azure-sync
bun install

# Create alias in package.json
cat >> package.json << 'EOF'
"scripts": {
  "azure-sync": "bun run tools/azure-sync/bin/cli.ts"
}
EOF

# Use via npm
npm run azure-sync setup
npm run azure-sync import 123
```

## Option 3: Copy to Project

Copy the tool directly into your project structure.

```bash
# In your Backlog.md project root
cp -r /path/to/azure-backlog-sync ./tools/

cd tools/azure-backlog-sync
bun install

# Create convenience script
cat > ../../azure-sync.sh << 'EOF'
#!/bin/bash
bun run tools/azure-backlog-sync/bin/cli.ts "$@"
EOF

chmod +x ../../azure-sync.sh

# Use
./azure-sync.sh setup
./azure-sync.sh import 123
```

## Option 4: npm Package (Future)

Once published to npm:

```bash
# Install globally
npm install -g azure-backlog-sync

# Or in your project
npm install --save-dev azure-backlog-sync

# Use
azure-backlog-sync setup
azure-backlog-sync import 123
```

## Option 5: Docker Image (Future)

```bash
# Build
docker build -t azure-backlog-sync .

# Run
docker run --rm -v $(pwd):/workspace azure-backlog-sync \
  import 123
```

## After Installation

### 1. Create Configuration

```bash
azure-backlog-sync setup

# Or manually:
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

### 2. Protect Credentials

Add to `.gitignore`:

```bash
echo "azure-backlog-sync.json" >> .gitignore
```

### 3. Test Connection

```bash
# Try importing a work item
azure-backlog-sync import 1

# Check for any errors
```

## Uninstall

### If Standalone

```bash
rm -rf /path/to/azure-backlog-sync
```

### If Symlinked

```bash
bun unlink
```

### If Git Submodule

```bash
git submodule deinit -f tools/azure-sync
rm -rf .git/modules/tools/azure-sync
git rm -f tools/azure-sync
git commit -m "Remove azure-backlog-sync submodule"
```

### If Copied

```bash
rm -rf tools/azure-backlog-sync
```

## Troubleshooting Installation

### "bun: command not found"

Install Bun first:
```bash
curl -fsSL https://bun.sh/install | bash
```

### "Cannot find module 'commander'"

Dependencies not installed:
```bash
cd /path/to/azure-backlog-sync
bun install
```

### Permission denied on CLI

Make the file executable:
```bash
chmod +x bin/cli.ts
```

### Azure-backlog-sync not found globally

If using `bun link`:
```bash
# Reinstall the link
cd /path/to/azure-backlog-sync
bun link --save
```

## Keeping Updated

### If Standalone (Git Clone)

```bash
cd /path/to/azure-backlog-sync
git pull origin main
bun install  # In case deps changed
```

### If Git Submodule

```bash
# In your Backlog.md project
git submodule update --remote
```

### If npm Package (Future)

```bash
npm update -g azure-backlog-sync
# or
npm update --save-dev azure-backlog-sync
```

## Next Steps

1. Read the [Quick Start Guide](./QUICKSTART.md)
2. Check the [README](./README.md) for full documentation
3. Review [Contributing Guide](./CONTRIBUTING.md) if interested in development

---

Choose the installation method that best fits your workflow!
