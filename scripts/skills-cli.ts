#!/usr/bin/env tsx
/**
 * skills-cli.ts
 * CLI tool for managing Skills.sh repository
 *
 * Usage:
 *   npx skills add <owner/repo>     - Add skills from a GitHub repository
 *   npx skills list                 - List all installed skills
 *   npx skills sync                 - Sync skills to Claude personal folder
 *   npx skills create <name>        - Create a new skill template
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execSync } from 'child_process';

// Configuration
const SKILLS_DIR = os.platform() === 'win32' ? 'D:\\Skills.sh\\skills' : path.join(os.homedir(), 'Desktop', 'Skills.sh', 'skills');
const TEMP_DIR = path.join(os.tmpdir(), 'skills-cli-temp');

interface GithubContent {
  name: string;
  path: string;
  type: 'file' | 'dir';
  download_url?: string;
}

/**
 * Ensure the skills directory exists
 */
function ensureSkillsDir(): void {
  if (!fs.existsSync(SKILLS_DIR)) {
    fs.mkdirSync(SKILLS_DIR, { recursive: true });
    console.log(`Created skills directory: ${SKILLS_DIR}`);
  }
}

/**
 * Clean up temp directory
 */
function cleanupTemp(): void {
  if (fs.existsSync(TEMP_DIR)) {
    fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  }
}

/**
 * Copy directory recursively
 */
function copyDir(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Fetch JSON from GitHub API
 */
async function fetchGithubAPI(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'skills-cli',
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Download a file from URL
 */
async function downloadFile(url: string, destPath: string): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download: ${response.status}`);
  }

  const buffer = await response.arrayBuffer();
  fs.writeFileSync(destPath, Buffer.from(buffer));
}

/**
 * Find skill folders in a GitHub repo (folders containing SKILL.md)
 */
async function findSkillsInRepo(owner: string, repo: string, repoPath: string = ''): Promise<string[]> {
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${repoPath}`;
  const contents = await fetchGithubAPI(apiUrl) as GithubContent[];

  const skillPaths: string[] = [];

  // Check if this directory has a SKILL.md
  const hasSkillMd = contents.some((item) => item.name === 'SKILL.md' && item.type === 'file');
  if (hasSkillMd) {
    skillPaths.push(repoPath);
    return skillPaths;
  }

  // Check subdirectories
  for (const item of contents) {
    if (item.type === 'dir' && !item.name.startsWith('.')) {
      const subPath = repoPath ? `${repoPath}/${item.name}` : item.name;
      const subSkills = await findSkillsInRepo(owner, repo, subPath);
      skillPaths.push(...subSkills);
    }
  }

  return skillPaths;
}

/**
 * Download a skill from GitHub
 */
async function downloadSkill(owner: string, repo: string, skillPath: string): Promise<void> {
  const skillName = path.basename(skillPath) || repo;
  const destDir = path.join(SKILLS_DIR, skillName);

  console.log(`  Downloading: ${skillName}...`);

  // Get contents of skill directory
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${skillPath}`;
  const contents = await fetchGithubAPI(apiUrl) as GithubContent[];

  // Create destination directory
  if (fs.existsSync(destDir)) {
    console.log(`    Skill "${skillName}" already exists, updating...`);
    fs.rmSync(destDir, { recursive: true, force: true });
  }
  fs.mkdirSync(destDir, { recursive: true });

  // Download all files
  for (const item of contents) {
    if (item.type === 'file' && item.download_url) {
      const filePath = path.join(destDir, item.name);
      await downloadFile(item.download_url, filePath);
      console.log(`    Downloaded: ${item.name}`);
    }
  }

  console.log(`  Installed: ${skillName}`);
}

/**
 * Add skills from a GitHub repository
 */
async function addFromGithub(repoRef: string): Promise<void> {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Skills.sh - Add from GitHub          ║');
  console.log('╚════════════════════════════════════════╝\n');

  // Parse owner/repo
  const match = repoRef.match(/^([^\/]+)\/([^\/]+)$/);
  if (!match) {
    console.error('Error: Invalid repository format. Use owner/repo (e.g., anthropics/skills)');
    process.exit(1);
  }

  const [, owner, repo] = match;
  console.log(`Repository: ${owner}/${repo}`);
  console.log(`Skills Dir: ${SKILLS_DIR}\n`);

  ensureSkillsDir();

  try {
    // Find skill folders
    console.log('Scanning repository for skills...');
    const skillPaths = await findSkillsInRepo(owner, repo);

    if (skillPaths.length === 0) {
      console.log('\nNo skills found in repository.');
      console.log('Skills must have a SKILL.md file in their folder.');
      return;
    }

    console.log(`Found ${skillPaths.length} skill(s):\n`);

    // Download each skill
    for (const skillPath of skillPaths) {
      await downloadSkill(owner, repo, skillPath);
    }

    console.log('\n✓ All skills installed successfully!');
    console.log(`\nRun 'npm run sync:skills' to sync to Claude.`);

  } catch (error) {
    console.error('\nError:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

/**
 * List all installed skills
 */
function listSkills(): void {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Skills.sh - Installed Skills         ║');
  console.log('╚════════════════════════════════════════╝\n');

  console.log(`Skills Dir: ${SKILLS_DIR}\n`);

  if (!fs.existsSync(SKILLS_DIR)) {
    console.log('No skills directory found.');
    return;
  }

  const entries = fs.readdirSync(SKILLS_DIR, { withFileTypes: true });
  const skills = entries.filter((e) => {
    if (!e.isDirectory() || e.name.startsWith('.')) return false;
    const skillMd = path.join(SKILLS_DIR, e.name, 'SKILL.md');
    return fs.existsSync(skillMd);
  });

  if (skills.length === 0) {
    console.log('No skills installed.');
    return;
  }

  console.log(`Found ${skills.length} skill(s):\n`);

  for (const skill of skills) {
    const skillMdPath = path.join(SKILLS_DIR, skill.name, 'SKILL.md');
    const content = fs.readFileSync(skillMdPath, 'utf-8');

    // Parse frontmatter for description
    const descMatch = content.match(/description:\s*(.+)/);
    const description = descMatch ? descMatch[1].trim() : 'No description';

    console.log(`  • ${skill.name}`);
    console.log(`    ${description}\n`);
  }
}

/**
 * Create a new skill template
 */
function createSkill(name: string): void {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Skills.sh - Create Skill             ║');
  console.log('╚════════════════════════════════════════╝\n');

  ensureSkillsDir();

  // Normalize name
  const skillName = name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const skillDir = path.join(SKILLS_DIR, skillName);

  if (fs.existsSync(skillDir)) {
    console.error(`Error: Skill "${skillName}" already exists.`);
    process.exit(1);
  }

  fs.mkdirSync(skillDir, { recursive: true });

  const template = `---
name: ${skillName}
description: Description of what this skill does
userInvocable: true
disableModelInvocation: false
allowedTools:
  - Read
  - Write
  - Bash
tags:
  - utility
category: custom
tier: 1
prerequisites: []
icon: "🔧"
---

# ${skillName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}

Describe what this skill does and how to use it.

## Instructions

1. Step one
2. Step two
3. Step three

## Examples

\`\`\`
Example usage here
\`\`\`

## Notes

Any additional notes or considerations.
`;

  fs.writeFileSync(path.join(skillDir, 'SKILL.md'), template, 'utf-8');

  console.log(`Created skill: ${skillName}`);
  console.log(`Location: ${skillDir}`);
  console.log(`\nEdit ${skillDir}\\SKILL.md to customize your skill.`);
}

/**
 * Sync skills to Claude personal folder
 */
function syncSkills(): void {
  console.log('\nRunning sync script...\n');

  try {
    execSync('npm run sync:skills', { stdio: 'inherit', cwd: process.cwd() });
  } catch {
    console.error('Sync failed. Make sure you run this from the SkillDex project directory.');
  }
}

/**
 * Print usage
 */
function printUsage(): void {
  console.log(`
Skills.sh CLI - Manage Claude Code skills

Usage:
  npx skills add <owner/repo>   Add skills from a GitHub repository
  npx skills list               List all installed skills
  npx skills create <name>      Create a new skill template
  npx skills sync               Sync skills to Claude personal folder

Examples:
  npx skills add anthropics/claude-skills
  npx skills create my-new-skill
  npx skills list
  npx skills sync

Skills Directory: ${SKILLS_DIR}
`);
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    return;
  }

  const command = args[0];

  switch (command) {
    case 'add':
      if (!args[1]) {
        console.error('Error: Missing repository. Usage: npx skills add <owner/repo>');
        process.exit(1);
      }
      await addFromGithub(args[1]);
      break;

    case 'list':
      listSkills();
      break;

    case 'create':
      if (!args[1]) {
        console.error('Error: Missing skill name. Usage: npx skills create <name>');
        process.exit(1);
      }
      createSkill(args[1]);
      break;

    case 'sync':
      syncSkills();
      break;

    case 'help':
    case '--help':
    case '-h':
      printUsage();
      break;

    default:
      console.error(`Unknown command: ${command}`);
      printUsage();
      process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
