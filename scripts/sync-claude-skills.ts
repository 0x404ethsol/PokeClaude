#!/usr/bin/env tsx
/**
 * sync-claude-skills.ts
 * Syncs skills from Desktop/Skills.sh/skills to the personal Claude skills folder.
 * Attempts symlink first; falls back to copy on Windows or if symlink fails.
 *
 * Usage: pnpm run sync:skills
 */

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

interface SyncResult {
  success: boolean;
  method: 'symlink' | 'copy' | 'none';
  skillsSynced: string[];
  errors: string[];
}

function getHomeDir(): string {
  return os.homedir();
}

function getSkillsRepoPath(): string {
  // Use D:\Skills.sh on Windows, ~/Desktop/Skills.sh on other platforms
  const platform = os.platform();
  if (platform === 'win32') {
    return 'D:\\Skills.sh';
  }
  return path.join(getHomeDir(), 'Desktop', 'Skills.sh');
}

function getPersonalClaudeSkillsDir(): string {
  return path.join(getHomeDir(), '.claude', 'skills');
}

function loadConfig(repoPath: string): SkillsConfig | null {
  const configPath = path.join(repoPath, 'skills.config.json');
  if (!fs.existsSync(configPath)) {
    return null;
  }
  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(content) as SkillsConfig;
  } catch {
    return null;
  }
}

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function isSymlink(p: string): boolean {
  try {
    const stats = fs.lstatSync(p);
    return stats.isSymbolicLink();
  } catch {
    return false;
  }
}

function removeIfExists(p: string): void {
  if (!fs.existsSync(p) && !isSymlink(p)) return;

  const stats = fs.lstatSync(p);
  if (stats.isSymbolicLink()) {
    fs.unlinkSync(p);
  } else if (stats.isDirectory()) {
    fs.rmSync(p, { recursive: true, force: true });
  } else {
    fs.unlinkSync(p);
  }
}

function copyDirRecursive(src: string, dest: string): void {
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function trySymlink(source: string, target: string): boolean {
  try {
    // On Windows, directory symlinks require 'junction' type or admin privileges
    // Junction works without admin on Windows
    const isWin = os.platform() === 'win32';
    const type = isWin ? 'junction' : 'dir';

    fs.symlinkSync(source, target, type);
    return true;
  } catch (error) {
    console.warn(`  Symlink failed: ${error}`);
    return false;
  }
}

function getSkillFolders(skillsDir: string): string[] {
  if (!fs.existsSync(skillsDir)) return [];

  return fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => {
      if (!entry.isDirectory()) return false;
      // Check if it has a SKILL.md
      const skillMdPath = path.join(skillsDir, entry.name, 'SKILL.md');
      return fs.existsSync(skillMdPath);
    })
    .map((entry) => entry.name);
}

function syncWithSymlink(sourceDir: string, targetDir: string): SyncResult {
  const result: SyncResult = {
    success: false,
    method: 'none',
    skillsSynced: [],
    errors: [],
  };

  // Ensure parent dir exists
  const parentDir = path.dirname(targetDir);
  ensureDir(parentDir);

  // Remove existing target if present
  if (fs.existsSync(targetDir) || isSymlink(targetDir)) {
    console.log(`  Removing existing: ${targetDir}`);
    removeIfExists(targetDir);
  }

  // Try to create symlink
  console.log(`  Attempting symlink: ${targetDir} -> ${sourceDir}`);
  if (trySymlink(sourceDir, targetDir)) {
    result.success = true;
    result.method = 'symlink';
    result.skillsSynced = getSkillFolders(sourceDir);
    console.log(`  Symlink created successfully!`);
  }

  return result;
}

function syncWithCopy(sourceDir: string, targetDir: string): SyncResult {
  const result: SyncResult = {
    success: false,
    method: 'copy',
    skillsSynced: [],
    errors: [],
  };

  // Ensure target dir exists
  ensureDir(targetDir);

  const skillFolders = getSkillFolders(sourceDir);
  console.log(`  Found ${skillFolders.length} skills to copy`);

  for (const skillName of skillFolders) {
    const srcSkillPath = path.join(sourceDir, skillName);
    const destSkillPath = path.join(targetDir, skillName);

    try {
      // Remove existing skill folder
      if (fs.existsSync(destSkillPath)) {
        fs.rmSync(destSkillPath, { recursive: true, force: true });
      }

      // Copy skill folder
      copyDirRecursive(srcSkillPath, destSkillPath);
      result.skillsSynced.push(skillName);
      console.log(`    Copied: ${skillName}`);
    } catch (error) {
      const msg = `Failed to copy ${skillName}: ${error}`;
      result.errors.push(msg);
      console.error(`    Error: ${msg}`);
    }
  }

  result.success = result.errors.length === 0;
  return result;
}

function main(): void {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Skills.sh Sync Script                ║');
  console.log('╚════════════════════════════════════════╝\n');

  const repoPath = getSkillsRepoPath();
  const config = loadConfig(repoPath);

  const sourceDir = config?.paths.skillsDir ?? path.join(repoPath, 'skills');
  const targetDir = config?.sync.personalClaudeSkillsDir ?? getPersonalClaudeSkillsDir();
  const preferredMethod = config?.sync.method ?? 'symlink';

  console.log(`Source:  ${sourceDir}`);
  console.log(`Target:  ${targetDir}`);
  console.log(`Method:  ${preferredMethod} (with fallback)\n`);

  // Verify source exists
  if (!fs.existsSync(sourceDir)) {
    console.error(`Error: Source skills directory not found!`);
    console.log(`Run 'pnpm run setup:skills' first to create Skills.sh repo.`);
    process.exit(1);
  }

  const skillCount = getSkillFolders(sourceDir).length;
  console.log(`Skills found in source: ${skillCount}\n`);

  let result: SyncResult;

  // Try symlink first (unless explicitly set to copy)
  if (preferredMethod === 'symlink') {
    console.log('Attempting symlink sync...');
    result = syncWithSymlink(sourceDir, targetDir);

    // Fallback to copy if symlink failed
    if (!result.success || result.method === 'none') {
      console.log('\nSymlink failed, falling back to copy...');
      result = syncWithCopy(sourceDir, targetDir);
    }
  } else {
    console.log('Using copy sync...');
    result = syncWithCopy(sourceDir, targetDir);
  }

  // Report results
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   Sync Results                         ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\nStatus:  ${result.success ? 'SUCCESS' : 'FAILED'}`);
  console.log(`Method:  ${result.method}`);
  console.log(`Skills:  ${result.skillsSynced.length} synced`);

  if (result.skillsSynced.length > 0) {
    console.log('\nSynced skills:');
    for (const skill of result.skillsSynced) {
      console.log(`  - ${skill}`);
    }
  }

  if (result.errors.length > 0) {
    console.log('\nErrors:');
    for (const error of result.errors) {
      console.log(`  - ${error}`);
    }
  }

  console.log(`\nClaude skills folder: ${targetDir}`);

  if (result.method === 'symlink') {
    console.log('\nNote: Using symlink. Changes in Skills.sh/skills will');
    console.log('automatically appear in Claude skills folder.');
  } else if (result.method === 'copy') {
    console.log('\nNote: Using copy mode. Run this script again after');
    console.log('making changes to Skills.sh/skills to sync updates.');
  }

  console.log('');
  process.exit(result.success ? 0 : 1);
}

main();
