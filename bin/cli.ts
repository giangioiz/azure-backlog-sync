#!/usr/bin/env bun
/**
 * Azure DevOps ↔ Backlog.md Synchronization CLI
 */

import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { Command } from "commander";
import { AzureDevOpsClient } from "../src/azure-client.ts";
import { BacklogClient } from "../src/backlog-client.ts";
import { SyncMapper } from "../src/mapper.ts";
import type { AzureDevOpsConfig, BacklogConfig, SyncConfig } from "../src/types.ts";

const program = new Command();

/**
 * Load configuration from azure-backlog-sync.json
 */
function loadConfig(projectRoot: string): SyncConfig {
  const configPath = join(projectRoot, "azure-backlog-sync.json");

  if (!existsSync(configPath)) {
    console.error(
      "❌ Configuration file not found: azure-backlog-sync.json",
    );
    console.error(
      "Please create it with Azure DevOps credentials. Example:",
    );
    console.error(JSON.stringify({
      azure: {
        organization: "your-org",
        project: "your-project",
        personalAccessToken: "your-pat",
      },
      backlog: {
        projectRoot: ".",
      },
    }, null, 2));
    process.exit(1);
  }

  try {
    const config = JSON.parse(readFileSync(configPath, "utf-8")) as SyncConfig;
    return config;
  } catch (error) {
    console.error("❌ Failed to parse configuration:", error);
    process.exit(1);
  }
}

/**
 * Generate next Backlog task ID
 */
function generateBacklogTaskId(projectRoot: string): string {
  const backlogDir = join(projectRoot, "backlog", "tasks");
  let maxId = 0;

  // This is a simplified version - in production, sync with Core.generateNextId()
  // For now, just find the highest number in existing files
  const fs = require("node:fs");
  if (fs.existsSync(backlogDir)) {
    const files = fs.readdirSync(backlogDir);
    for (const file of files) {
      const match = file.match(/task-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxId) {
          maxId = num;
        }
      }
    }
  }

  return `task-${maxId + 1}`;
}

/**
 * Import command: Azure → Backlog
 */
async function handleImport(
  workItemId: string,
  options: { force?: boolean },
) {
  const projectRoot = resolve(process.cwd());
  const config = loadConfig(projectRoot);

  try {
    const azureClient = new AzureDevOpsClient(config.azure);
    const backlogClient = new BacklogClient(config.backlog.projectRoot);

    console.log(`📥 Importing work item ${workItemId} from Azure DevOps...`);

    // Fetch work item from Azure
    const workItem = await azureClient.getWorkItem(parseInt(workItemId, 10));
    console.log(`✓ Fetched: ${workItem.fields["System.Title"]}`);

    // Generate Backlog task ID
    const backlogTaskId = generateBacklogTaskId(config.backlog.projectRoot);

    // Convert to Backlog format
    const mapper = new SyncMapper(azureClient);
    const backlogTask = mapper.azureToBacklog(workItem, backlogTaskId);

    // Check if task already exists
    const existing = await backlogClient.loadTask(backlogTaskId);
    if (existing && !options.force) {
      console.warn(`⚠️  Task ${backlogTaskId} already exists. Use --force to overwrite.`);
      process.exit(1);
    }

    // Create/update task
    const filePath = await backlogClient.createTask(backlogTask);

    console.log(`✅ Task imported successfully!`);
    console.log(`📄 File: ${filePath}`);
    console.log(`📌 Task ID: ${backlogTaskId}`);
    console.log(`📝 Title: ${backlogTask.title}`);
    console.log(`📊 Status: ${backlogTask.status}`);
    if (backlogTask.priority) {
      console.log(`⚡ Priority: ${backlogTask.priority}`);
    }
  } catch (error) {
    console.error("❌ Import failed:", error);
    process.exit(1);
  }
}

/**
 * Export command: Backlog → Azure
 */
async function handleExport(
  taskId: string,
  workItemId: string,
  options: Record<string, unknown>,
) {
  const projectRoot = resolve(process.cwd());
  const config = loadConfig(projectRoot);

  try {
    const azureClient = new AzureDevOpsClient(config.azure);
    const backlogClient = new BacklogClient(config.backlog.projectRoot);

    console.log(`📤 Exporting task ${taskId} to Azure DevOps...`);

    // Load Backlog task
    const backlogTask = await backlogClient.loadTask(taskId);
    if (!backlogTask) {
      console.error(`❌ Task ${taskId} not found in Backlog`);
      process.exit(1);
    }

    console.log(`✓ Loaded: ${backlogTask.title}`);

    // Convert to Azure format
    const mapper = new SyncMapper(azureClient);
    const azureUpdates = mapper.backlogToAzure(backlogTask);

    // Update work item in Azure
    const updated = await azureClient.updateWorkItem(
      parseInt(workItemId, 10),
      azureUpdates,
    );

    console.log(`✅ Work item updated successfully!`);
    console.log(`📌 Work Item ID: ${updated.id}`);
    console.log(`📝 Title: ${updated.fields["System.Title"]}`);
    console.log(`📊 State: ${updated.fields["System.State"]}`);
  } catch (error) {
    console.error("❌ Export failed:", error);
    process.exit(1);
  }
}

/**
 * Sync command: Bidirectional sync
 */
async function handleSync(
  taskId: string,
  workItemId: string,
  options: { direction?: "azure-to-backlog" | "backlog-to-azure" },
) {
  const projectRoot = resolve(process.cwd());
  const config = loadConfig(projectRoot);

  try {
    const azureClient = new AzureDevOpsClient(config.azure);
    const backlogClient = new BacklogClient(config.backlog.projectRoot);
    const mapper = new SyncMapper(azureClient);

    const direction = options.direction || "backlog-to-azure";

    console.log(`🔄 Syncing ${taskId} ↔ ${workItemId}...`);

    if (direction === "azure-to-backlog") {
      // Azure → Backlog
      const workItem = await azureClient.getWorkItem(parseInt(workItemId, 10));
      const backlogTask = await backlogClient.loadTask(taskId);

      if (!backlogTask) {
        console.error(`❌ Task ${taskId} not found`);
        process.exit(1);
      }

      const updated = mapper.azureToBacklog(workItem, taskId);
      const filePath = await backlogClient.updateTask(taskId, updated);

      console.log(`✅ Synced from Azure → Backlog`);
      console.log(`📄 Updated: ${filePath}`);
    } else {
      // Backlog → Azure
      const backlogTask = await backlogClient.loadTask(taskId);
      if (!backlogTask) {
        console.error(`❌ Task ${taskId} not found`);
        process.exit(1);
      }

      const azureUpdates = mapper.backlogToAzure(backlogTask);
      const updated = await azureClient.updateWorkItem(
        parseInt(workItemId, 10),
        azureUpdates,
      );

      console.log(`✅ Synced from Backlog → Azure`);
      console.log(`📌 Updated: Work Item ${updated.id}`);
    }
  } catch (error) {
    console.error("❌ Sync failed:", error);
    process.exit(1);
  }
}

/**
 * Setup command: Initialize configuration
 */
async function handleSetup() {
  console.log("🔧 Azure DevOps ↔ Backlog.md Setup\n");

  const readline = require("node:readline");
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (prompt: string): Promise<string> => {
    return new Promise((resolve) => {
      rl.question(prompt, resolve);
    });
  };

  try {
    const org = await question(
      "Azure DevOps Organization: ",
    );
    const project = await question("Project Name: ");
    const pat = await question("Personal Access Token (PAT): ");

    const config = {
      azure: {
        organization: org,
        project,
        personalAccessToken: pat,
      },
      backlog: {
        projectRoot: ".",
      },
    };

    const configPath = join(process.cwd(), "azure-backlog-sync.json");
    const fs = require("node:fs");
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

    console.log(`\n✅ Configuration saved to ${configPath}`);
    console.log("⚠️  Add this file to .gitignore to protect your PAT!\n");
  } catch (error) {
    console.error("❌ Setup failed:", error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Setup program
program
  .name("azure-backlog-sync")
  .description("Sync Azure DevOps work items with Backlog.md tasks")
  .version("1.0.0");

program
  .command("setup")
  .description("Initialize configuration")
  .action(handleSetup);

program
  .command("import <workItemId>")
  .description("Import work item from Azure DevOps to Backlog.md")
  .option("--force", "Force overwrite if task already exists")
  .action(handleImport);

program
  .command("export <taskId> <workItemId>")
  .description("Export Backlog.md task to Azure DevOps")
  .action(handleExport);

program
  .command("sync <taskId> <workItemId>")
  .description("Bidirectional sync between task and work item")
  .option(
    "--direction <dir>",
    "Sync direction: azure-to-backlog or backlog-to-azure",
    "backlog-to-azure",
  )
  .action(handleSync);

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
