# Tracky CLI

Tracky CLI is a simple file version tracker for local projects.

## Install

Install globally from npm:

npm i -g tracky-cli-yogesh

After install, use the `tracky` command from any project folder.

## Quick Start

1. Go to your project folder.
2. Initialize Tracky.
3. Save changes.
4. Check history or restore an old version.

Example:

tracky start
tracky save .
tracky status
tracky history
tracky restore 1

## Commands

### start

Initialize tracking in the current project.

tracky start

Creates:
- .tracky/history.json
- .tracky/hashes.json
- .tracky/versions/

### save [files...]

Save changed files as a new version.

Save all files in current project:

tracky save .

Save selected files:

tracky save src/index.js package.json

### status

Show files that changed since last save.

tracky status

### history

Show saved versions.

tracky history

### restore <version>

Restore files from a previous version.

tracky restore 2

## Notes

- Tracky stores versions inside the .tracky folder in your project.
- Restore uses safe mode (copies tracked files back without deleting unrelated files).

## Package Info

- npm package: tracky-cli-yogesh
- command: tracky
