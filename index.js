#!/usr/bin/env node

const { Command } = require("commander");
const {
  startProject,
  saveChanges,
  showHistory,
  restoreVersion,
  showStatus,
} = require("./controllers/trackyController");

const program = new Command();

program.name("tracky").version("1.0.0");

program
  .command("start")
  .description("Initialize project")
  .action(startProject);

program
  .command("save [files...]")
  .description("Save files")
  .action(saveChanges);

program
  .command("history")
  .description("Show history")
  .action(showHistory);

program
  .command("restore <version>")
  .description("Restore version")
  .action(restoreVersion);

program
  .command("status")
  .description("Check changes")
  .action(showStatus);

program.parse(process.argv);