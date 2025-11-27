---
id: task-7
title: Implement export command
status: To Do
assignee: []
created_date: '2025-11-27 15:45'
labels:
  - cli
  - export
dependencies: []
priority: high
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Create CLI export command to send backlog updates back to Azure
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Read task from backlog/tasks/
- [ ] #2 Convert Backlog format to Azure work item format
- [ ] #3 Update work item in Azure via PATCH request
- [ ] #4 Handle concurrency and revision conflicts
- [ ] #5 Provide clear feedback on success/failure
<!-- AC:END -->
