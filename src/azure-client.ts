/**
 * Azure DevOps API Client
 * Handles fetching and updating work items
 */

import type { AzureDevOpsConfig, AzureWorkItem } from "./types.ts";

export class AzureDevOpsClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(config: AzureDevOpsConfig) {
    this.baseUrl = `https://dev.azure.com/${config.organization}/${config.project}/_apis`;
    const auth = Buffer.from(`:${config.personalAccessToken}`).toString("base64");
    this.headers = {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    };
  }

  /**
   * Fetch a work item by ID
   */
  async getWorkItem(id: number): Promise<AzureWorkItem> {
    const url = `${this.baseUrl}/wit/workitems/${id}?api-version=7.1&$expand=all`;

    const response = await fetch(url, {
      method: "GET",
      headers: this.headers,
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch work item ${id}: ${response.status} ${response.statusText}`,
      );
    }

    return response.json();
  }

  /**
   * Update a work item with new fields
   */
  async updateWorkItem(
    id: number,
    updates: Record<string, unknown>,
  ): Promise<AzureWorkItem> {
    const url = `${this.baseUrl}/wit/workitems/${id}?api-version=7.1`;

    // Convert updates to Azure patch format
    const patchDocument = Object.entries(updates).map(([key, value]) => ({
      op: "replace",
      path: `/fields/${key}`,
      value,
    }));

    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        ...this.headers,
        "Content-Type": "application/json-patch+json",
      },
      body: JSON.stringify(patchDocument),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Failed to update work item ${id}: ${response.status} ${errorText}`,
      );
    }

    return response.json();
  }

  /**
   * Parse priority from Azure (1=high, 2=medium, 3=low) to backlog format
   */
  priorityFromAzure(azurePriority?: number): "high" | "medium" | "low" {
    switch (azurePriority) {
      case 1:
        return "high";
      case 2:
        return "medium";
      case 3:
        return "low";
      default:
        return "medium";
    }
  }

  /**
   * Convert priority from backlog format to Azure (high=1, medium=2, low=3)
   */
  priorityToAzure(priority: "high" | "medium" | "low"): number {
    switch (priority) {
      case "high":
        return 1;
      case "medium":
        return 2;
      case "low":
        return 3;
      default:
        return 2;
    }
  }

  /**
   * Extract acceptance criteria from work item description
   */
  extractAcceptanceCriteria(description?: string): string[] {
    if (!description) return [];

    const criteria: string[] = [];
    const lines = description.split("\n");
    let inAcceptanceSection = false;

    for (const line of lines) {
      if (line.toLowerCase().includes("acceptance criteria")) {
        inAcceptanceSection = true;        continue;
      }

      if (inAcceptanceSection && line.trim()) {
        // Match bullet points or checkboxes
        const match = line.match(/^[\s]*[-*•✓☐☑]\s+(.+)$/);
        if (match) {
          criteria.push(match[1]);
        } else if (line.trim().startsWith("-") || line.trim().startsWith("*")) {
          criteria.push(line.trim().slice(1).trim());
        }
      }
    }

    return criteria;
  }
}
