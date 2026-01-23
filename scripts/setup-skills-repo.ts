#!/usr/bin/env tsx
/**
 * setup-skills-repo.ts
 * Creates the Desktop Skills.sh repository structure for storing Claude skills.
 *
 * Usage: pnpm run setup:skills
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

interface SkillsConfig {
  version: string;
  paths: {
    skillsRepo: string;
    skillsDir: string;
    vendorDir: string;
    scriptsDir: string;
  };
  sync: {
    personalClaudeSkillsDir: string;
    method: 'symlink' | 'copy';
  };
  createdAt: string;
  updatedAt: string;
}

function getHomeDir(): string {
  return os.homedir();
}

function getSkillsRepoBasePath(): string {
  // Use D:\ drive on Windows, ~/Desktop on other platforms
  const platform = os.platform();
  if (platform === 'win32') {
    return 'D:\\';
  }
  return path.join(getHomeDir(), 'Desktop');
}

function getPersonalClaudeSkillsDir(): string {
  const home = getHomeDir();
  // Windows: %USERPROFILE%\.claude\skills
  // macOS/Linux: ~/.claude/skills
  return path.join(home, '.claude', 'skills');
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`  Created: ${dirPath}`);
  } else {
    console.log(`  Exists:  ${dirPath}`);
  }
}

function initGitRepo(repoPath: string): void {
  const gitDir = path.join(repoPath, '.git');
  if (!fs.existsSync(gitDir)) {
    try {
      execSync('git init', { cwd: repoPath, stdio: 'pipe' });
      console.log(`  Initialized git repository`);
    } catch (error) {
      console.warn(`  Warning: Could not initialize git repo: ${error}`);
    }
  } else {
    console.log(`  Git already initialized`);
  }
}

function writeReadme(repoPath: string): void {
  const readmePath = path.join(repoPath, 'README.md');
  const content = `# Skills.sh - Claude Skills Repository

A canonical repository of Claude Code skills for use with SkillDex.

## Structure

\`\`\`
Skills.sh/
├── skills/           # Your skill definitions
│   └── <skill-name>/
│       └── SKILL.md  # Skill definition with YAML frontmatter
├── vendor/           # Third-party or shared skills
├── scripts/          # Utility scripts
├── skills.config.json
└── README.md
\`\`\`

## Adding a New Skill

1. Create a folder in \`skills/\` with your skill name (kebab-case)
2. Add a \`SKILL.md\` file with YAML frontmatter:

\`\`\`markdown
---
name: my-awesome-skill
description: A brief description of what this skill does
userInvocable: true
disableModelInvocation: false
allowedTools:
  - Read
  - Write
  - Bash
tags:
  - utility
  - automation
---

# My Awesome Skill

Detailed instructions for the skill...
\`\`\`

## Frontmatter Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Unique skill identifier |
| description | string | Yes | Brief description |
| userInvocable | boolean | No | Can user invoke directly (default: true) |
| disableModelInvocation | boolean | No | Prevent model from auto-invoking (default: false) |
| allowedTools | string[] | No | List of allowed tools |
| tags | string[] | No | Categorization tags |

## Syncing to Claude

Run the sync script to mirror skills to your personal Claude skills folder:

\`\`\`bash
pnpm run sync:skills
\`\`\`

This will either symlink or copy skills to \`~/.claude/skills\`.

## License

MIT
`;

  fs.writeFileSync(readmePath, content, 'utf-8');
  console.log(`  Wrote README.md`);
}

function writeGitignore(repoPath: string): void {
  const gitignorePath = path.join(repoPath, '.gitignore');
  const content = `# OS files
.DS_Store
Thumbs.db

# Editor
.vscode/
.idea/

# Node (if scripts use node_modules)
node_modules/

# Secrets
.env
.env.local
*.key
*.pem

# Temp
*.tmp
*.temp
`;

  fs.writeFileSync(gitignorePath, content, 'utf-8');
  console.log(`  Wrote .gitignore`);
}

function writeConfig(repoPath: string, config: SkillsConfig): void {
  const configPath = path.join(repoPath, 'skills.config.json');
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
  console.log(`  Wrote skills.config.json`);
}

function main(): void {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Skills.sh Repository Setup Script    ║');
  console.log('╚════════════════════════════════════════╝\n');

  const platform = os.platform();
  const homeDir = getHomeDir();
  const basePath = getSkillsRepoBasePath();
  const repoPath = path.join(basePath, 'Skills.sh');
  const skillsDir = path.join(repoPath, 'skills');
  const vendorDir = path.join(repoPath, 'vendor');
  const scriptsDir = path.join(repoPath, 'scripts');
  const personalClaudeSkillsDir = getPersonalClaudeSkillsDir();

  console.log(`Platform:     ${platform}`);
  console.log(`Home:         ${homeDir}`);
  console.log(`Base Path:    ${basePath}`);
  console.log(`Skills Repo:  ${repoPath}`);
  console.log(`Claude Skills: ${personalClaudeSkillsDir}\n`);

  // Verify base path exists
  if (!fs.existsSync(basePath)) {
    console.error(`Error: Base path not found at ${basePath}`);
    console.log('Creating base path...');
    fs.mkdirSync(basePath, { recursive: true });
  }

  console.log('Creating repository structure...');

  // Create main repo folder
  ensureDir(repoPath);

  // Create subfolders
  ensureDir(skillsDir);
  ensureDir(vendorDir);
  ensureDir(scriptsDir);

  // Initialize git
  console.log('\nInitializing git...');
  initGitRepo(repoPath);

  // Write files
  console.log('\nWriting configuration files...');

  const config: SkillsConfig = {
    version: '1.0.0',
    paths: {
      skillsRepo: repoPath,
      skillsDir: skillsDir,
      vendorDir: vendorDir,
      scriptsDir: scriptsDir,
    },
    sync: {
      personalClaudeSkillsDir: personalClaudeSkillsDir,
      method: 'symlink', // Will fallback to copy if symlink fails
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  writeConfig(repoPath, config);
  writeReadme(repoPath);
  writeGitignore(repoPath);

  // Create a placeholder in skills dir
  const placeholderPath = path.join(skillsDir, '.gitkeep');
  if (!fs.existsSync(placeholderPath)) {
    fs.writeFileSync(placeholderPath, '');
    console.log(`  Created skills/.gitkeep`);
  }

  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Setup Complete!                      ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\nYour Skills.sh repo is ready at:\n  ${repoPath}`);
  console.log(`\nNext steps:`);
  console.log(`  1. Add skills to ${skillsDir}`);
  console.log(`  2. Run 'pnpm run sync:skills' to sync to Claude`);
  console.log(`  3. Start SkillDex with 'pnpm dev'\n`);
}

main();
