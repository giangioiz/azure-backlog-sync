/**
 * Mapper between Azure DevOps and Backlog.md formats
 */

import type { AzureWorkItem, BacklogTask } from "./types.ts";
import { AzureDevOpsClient } from "./azure-client.ts";

export class SyncMapper {
  private azureClient: AzureDevOpsClient;

  constructor(azureClient: AzureDevOpsClient) {
    this.azureClient = azureClient;
  }

  /**
   * Convert Azure work item to Backlog task
   */
  azureToBacklog(workItem: AzureWorkItem, backlogTaskId: string): BacklogTask {
    const fields = workItem.fields;

    const title = String(fields["System.Title"] || "");
    const description = fields["System.Description"] || "";
    const priority = this.azureClient.priorityFromAzure(
      fields["Microsoft.VSTS.Common.Priority"],
    );

    // Extract acceptance criteria from description or AC field
    const acceptanceCriteria =
      this.azureClient.extractAcceptanceCriteria(description) ||
      this.extractAcceptanceCriteriaFromField(
        fields["Microsoft.VSTS.CMMI.AcceptanceCriteria"] ||
          fields["Microsoft.VSTS.Common.AcceptanceCriteria"],
      );

    // Extract assignee
    const assignee = fields["System.AssignedTo"]
      ? [fields["System.AssignedTo"].displayName]
      : [];

    // Parse tags to labels
    const labels = fields["System.Tags"]
      ? fields["System.Tags"].split(";").map((t) => t.trim())
      : [];

    return {
      id: backlogTaskId,
      title,
      status: this.mapAzureStateToBlogStatus(fields["System.State"]),
      description: this.cleanDescription(description),
      priority,
      assignee: assignee.length > 0 ? assignee : undefined,
      labels: labels.length > 0 ? labels : undefined,
      acceptanceCriteria: acceptanceCriteria.length > 0 ? acceptanceCriteria : undefined,
      createdDate: new Date(fields["System.CreatedDate"]).toISOString().slice(0, 16).replace("T", " "),
      updatedDate: new Date(fields["System.ChangedDate"]).toISOString().slice(0, 16).replace("T", " "),
    };
  }

  /**
   * Convert Backlog task to Azure work item fields
   */
  backlogToAzure(task: BacklogTask): Record<string, unknown> {
    const updates: Record<string, unknown> = {};

    if (task.title) {
      updates["System.Title"] = task.title;
    }

    if (task.status) {
      updates["System.State"] = this.mapBacklogStatusToAzureState(task.status);
    }

    if (task.priority) {
      updates["Microsoft.VSTS.Common.Priority"] = this.azureClient.priorityToAzure(
        task.priority,
      );
    }

    if (task.assignee && task.assignee.length > 0) {
      // Note: Azure requires email or unique name, adjust as needed
      updates["System.AssignedTo"] = task.assignee[0];
    }

    if (task.labels && task.labels.length > 0) {
      updates["System.Tags"] = task.labels.join(";");
    }

    // Build description with sections
    let description = task.description || "";

    if (task.acceptanceCriteria && task.acceptanceCriteria.length > 0) {
      description += "\n\n## Acceptance Criteria\n";
      for (const criterion of task.acceptanceCriteria) {
        description += `- ${criterion}\n`;
      }
    }

    if (task.implementationPlan) {
      description += `\n\n## Implementation Plan\n${task.implementationPlan}`;
    }

    if (task.implementationNotes) {
      description += `\n\n## Implementation Notes\n${task.implementationNotes}`;
    }

    if (description) {
      updates["System.Description"] = description;
    }

    return updates;
  }

  /**
   * Map Azure state to Backlog status
   */
  private mapAzureStateToBlogStatus(azureState: string): string {
    const state = azureState.toLowerCase();

    if (state.includes("done") || state.includes("closed")) {
      return "Done";
    }
    if (state.includes("progress")) {
      return "In Progress";
    }
    if (state.includes("todo") || state.includes("new")) {
      return "To Do";
    }

    return azureState; // Return as-is if not recognized
  }

  /**
   * Map Backlog status to Azure state
   */
  private mapBacklogStatusToAzureState(status: string): string {
    const s = status.toLowerCase();

    if (s === "done" || s === "completed") {
      return "Done";
    }
    if (s === "in progress" || s === "inprogress") {
      return "In Progress";
    }
    if (s === "to do" || s === "todo") {
      return "New";
    }

    return status; // Return as-is if not recognized
  }

  /**
   * Extract acceptance criteria from dedicated field
   */
  private extractAcceptanceCriteriaFromField(field?: string): string[] {
    if (!field) return [];

    return field
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => {
        // Remove bullet points, checkboxes, etc.
        return line.replace(/^[\s]*[-*•✓☐☑]\s+/, "").trim();
      });
  }

  /**
   * Clean description by removing acceptance criteria sections
   */
  private cleanDescription(description: string): string {
    if (!description) return "";

    // Remove acceptance criteria section if present
    const lines = description.split("\n");
    const cleanLines: string[] = [];
    let skipSection = false;

    for (const line of lines) {
      if (line.toLowerCase().includes("acceptance criteria")) {
        skipSection = true;
        continue;
      }
      if (line.startsWith("##") && skipSection) {
        skipSection = false;
      }
      if (!skipSection) {
        cleanLines.push(line);
      }
    }

    return cleanLines.join("\n").trim();
  }
}
