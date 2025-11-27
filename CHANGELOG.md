# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-11-27

### Added

- Initial release of Azure DevOps ↔ Backlog.md sync tool
- `import` command to fetch work items from Azure and create Backlog tasks
- `export` command to update Azure work items with Backlog task content
- `sync` command for bidirectional synchronization
- `setup` command for interactive configuration
- Field mapping between Azure and Backlog formats:
  - Title, Description, Status, Priority
  - Acceptance Criteria
  - Assignees, Tags/Labels
  - Creation and update dates
- TypeScript implementation with full type safety
- Comprehensive documentation and examples
- CLI tool for easy integration into any Backlog.md project
- Support for custom status and priority mapping

### Features

- Azure DevOps Personal Access Token authentication
- Automatic field conversion with sensible defaults
- Markdown-based task format compatible with Backlog.md
- Support for acceptance criteria, implementation plans, and notes
- Bidirectional sync capabilities
- Clear CLI feedback with emoji indicators
- Example configurations and task templates

## [Unreleased]

### Planned

- Batch import/export for multiple work items
- Automatic sync scheduling
- Conflict resolution UI for sync conflicts
- Support for work item links/dependencies
- Custom field mapping configuration
- Interactive task picker
- Sync history and audit log
- GitHub Actions integration
