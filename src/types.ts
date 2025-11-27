/**
 * Types for Azure DevOps sync integration
 */

export interface AzureDevOpsConfig {
  organization: string;
  project: string;
  personalAccessToken: string;
}

export interface BacklogConfig {
  projectRoot: string;
}

export interface SyncConfig {
  azure: AzureDevOpsConfig;
  backlog: BacklogConfig;
}

export interface BacklogTask {
  id: string;
  title: string;
  status: string;
  description?: string;
  priority?: "high" | "medium" | "low";
  assignee?: string[];
  labels?: string[];
  createdDate: string;
  updatedDate?: string;
  implementationPlan?: string;
  implementationNotes?: string;
  acceptanceCriteria?: string[];
  dependencies?: string[];
}

export interface AzureWorkItem {
  id: number;
  rev: number;
  fields: {
    "System.Id": number;
    "System.Title": string;
    "System.State": string;
    "System.Description"?: string;
    "Microsoft.VSTS.Common.Priority"?: number; // 1=high, 2=medium, 3=low
    "System.AssignedTo"?: {
      displayName: string;
      uniqueName: string;
      id: string;
    };
    "System.Tags"?: string;
    "System.CreatedDate": string;
    "System.ChangedDate": string;
    "System.AreaPath"?: string;
    "System.IterationPath"?: string;
    "Microsoft.VSTS.CMMI.AcceptanceCriteria"?: string;
    "Microsoft.VSTS.Common.AcceptanceCriteria"?: string;
  };
  _links: {
    self: { href: string };
    workItemUpdates: { href: string };
    html: { href: string };
  };
}

export interface SyncResult {
  success: boolean;
  message: string;
  importedId?: string;
  updatedId?: string;
  errors?: string[];
}
