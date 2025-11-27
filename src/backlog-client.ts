/**
 * Backlog.md API Client
 * Handles reading and writing tasks to local backlog.md projects
 */

import { join } from "node:path";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import type { BacklogTask } from "./types.ts";

export class BacklogClient {
  private projectRoot: string;

  constructor(projectRoot: string) {
    this.projectRoot = projectRoot;
  }

  /**
   * Load a task by ID
   */
  async loadTask(taskId: string): Promise<BacklogTask | null> {
    const filePath = this.getTaskFilePath(taskId);

    if (!existsSync(filePath)) {
      return null;
    }

    try {
      const content = readFileSync(filePath, "utf-8");
      return this.parseTaskMarkdown(content, taskId);
    } catch (error) {
      console.error(`Failed to load task ${taskId}:`, error);
      return null;
    }
  }

  /**
   * Create a new task
   */
  async createTask(task: BacklogTask): Promise<string> {
    const taskPath = this.getTaskFilePath(task.id);
    const taskDir = join(this.projectRoot, "backlog", "tasks");

    // Ensure directory exists
    if (!existsSync(taskDir)) {
      mkdirSync(taskDir, { recursive: true });
    }

    const markdown = this.buildTaskMarkdown(task);
    writeFileSync(taskPath, markdown, "utf-8");

    return taskPath;
  }

  /**
   * Update an existing task
   */
  async updateTask(taskId: string, updates: Partial<BacklogTask>): Promise<string> {
    const existingTask = await this.loadTask(taskId);
    if (!existingTask) {
      throw new Error(`Task ${taskId} not found`);
    }

    const mergedTask: BacklogTask = { ...existingTask, ...updates };
    const taskPath = this.getTaskFilePath(taskId);
    const markdown = this.buildTaskMarkdown(mergedTask);
    writeFileSync(taskPath, markdown, "utf-8");

    return taskPath;
  }

  /**
   * Get the file path for a task
   */
  private getTaskFilePath(taskId: string): string {
    return join(this.projectRoot, "backlog", "tasks", `${taskId}.md`);
  }

  /**
   * Parse task from markdown format
   */
  private parseTaskMarkdown(content: string, taskId: string): BacklogTask {
    const lines = content.split("\n");

    // Extract frontmatter
    let frontmatterEnd = -1;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim() === "---") {
        frontmatterEnd = i;
        break;
      }
    }

    if (frontmatterEnd === -1) {
      throw new Error("Invalid task format: missing frontmatter");
    }

    const frontmatterLines = lines.slice(1, frontmatterEnd);
    const bodyLines = lines.slice(frontmatterEnd + 1);

    const frontmatter: Record<string, unknown> = {};
    for (const line of frontmatterLines) {
      const match = line.match(/^([^:]+):\s*(.*)$/);
      if (match) {
        const key = match[1].trim();
        let value: unknown = match[2].trim();

        // Parse YAML values
        if (value === "[]") {
          value = [];
        } else if (value?.startsWith("[") && value?.endsWith("]")) {
          try {
            value = JSON.parse(value);
          } catch {
            value = [value];
          }
        }

        frontmatter[key] = value;
      }
    }

    // Parse body sections
    let description = "";
    let implementationPlan = "";
    let implementationNotes = "";
    let acceptanceCriteria: string[] = [];

    let currentSection = "description";
    let currentContent = "";

    for (const line of bodyLines) {
      if (line.startsWith("## ")) {
        // Save previous section
        if (currentSection === "description" && currentContent) {
          description = currentContent.trim();
        } else if (currentSection === "plan" && currentContent) {
          implementationPlan = currentContent.trim();
        } else if (currentSection === "notes" && currentContent) {
          implementationNotes = currentContent.trim();
        }

        // Determine new section
        if (line.includes("Acceptance Criteria")) {
          currentSection = "acceptance";
        } else if (line.includes("Implementation Plan")) {
          currentSection = "plan";
        } else if (line.includes("Implementation Notes")) {
          currentSection = "notes";
        }

        currentContent = "";
      } else if (currentSection === "acceptance" && line.trim()) {
        const match = line.match(/^[\s]*[-*•]\s+(.+)$/);
        if (match) {
          acceptanceCriteria.push(match[1]);
        }
      } else {
        currentContent += line + "\n";
      }
    }

    // Save last section
    if (currentSection === "description" && currentContent) {
      description = currentContent.trim();
    } else if (currentSection === "plan" && currentContent) {
      implementationPlan = currentContent.trim();
    } else if (currentSection === "notes" && currentContent) {
      implementationNotes = currentContent.trim();
    }

    return {
      id: taskId,
      title: String(frontmatter.title || ""),
      status: String(frontmatter.status || ""),
      description: description || undefined,
      priority: (frontmatter.priority as "high" | "medium" | "low") || undefined,
      assignee: Array.isArray(frontmatter.assignee)
        ? (frontmatter.assignee as string[])
        : undefined,
      labels: Array.isArray(frontmatter.labels)
        ? (frontmatter.labels as string[])
        : undefined,
      createdDate: String(frontmatter.createdDate || ""),
      updatedDate: frontmatter.updatedDate ? String(frontmatter.updatedDate) : undefined,
      implementationPlan: implementationPlan || undefined,
      implementationNotes: implementationNotes || undefined,
      acceptanceCriteria: acceptanceCriteria.length > 0 ? acceptanceCriteria : undefined,
      dependencies: Array.isArray(frontmatter.dependencies)
        ? (frontmatter.dependencies as string[])
        : undefined,
    };
  }

  /**
   * Build task markdown from task object
   */
  private buildTaskMarkdown(task: BacklogTask): string {
    const frontmatter = [
      `title: "${task.title}"`,
      `status: "${task.status}"`,
      `assignee: ${JSON.stringify(task.assignee || [])}`,
      `labels: ${JSON.stringify(task.labels || [])}`,
      `dependencies: ${JSON.stringify(task.dependencies || [])}`,
      `createdDate: ${task.createdDate}`,
    ];

    if (task.updatedDate) {
      frontmatter.push(`updatedDate: ${task.updatedDate}`);
    }

    if (task.priority) {
      frontmatter.push(`priority: ${task.priority}`);
    }

    let body = "";

    if (task.description) {
      body += `\n${task.description}\n`;
    }

    if (task.acceptanceCriteria && task.acceptanceCriteria.length > 0) {
      body += "\n## Acceptance Criteria\n";
      for (const criterion of task.acceptanceCriteria) {
        body += `- ${criterion}\n`;
      }
    }

    if (task.implementationPlan) {
      body += `\n## Implementation Plan\n${task.implementationPlan}\n`;
    }

    if (task.implementationNotes) {
      body += `\n## Implementation Notes\n${task.implementationNotes}\n`;
    }

    return `---\n${frontmatter.join("\n")}\n---\n${body}`;
  }
}
