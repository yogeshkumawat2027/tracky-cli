const fs = require("fs-extra");
const path = require("path");
const crypto = require("crypto");

const TRACKY_DIR = ".tracky";
const HISTORY_FILE = path.join(TRACKY_DIR, "history.json");
const VERSION_DIR = path.join(TRACKY_DIR, "versions");
const HASH_FILE = path.join(TRACKY_DIR, "hashes.json");

// 🔹 Get all files
function getAllFiles(dir, files = []) {
  const items = fs.readdirSync(dir);

  items.forEach((item) => {
    const fullPath = path.join(dir, item);

    if (fullPath.includes(".tracky")) return;

    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, files);
    } else {
      files.push(fullPath);
    }
  });

  return files;
}

// 🔹 Hash
function getFileHash(filePath) {
  const data = fs.readFileSync(filePath);
  return crypto.createHash("sha1").update(data).digest("hex");
}

// 🔹 START
async function startProject() {
  if (!fs.existsSync(TRACKY_DIR)) {
    fs.mkdirSync(TRACKY_DIR);
    fs.mkdirSync(VERSION_DIR);

    fs.writeJsonSync(HISTORY_FILE, []);
    fs.writeJsonSync(HASH_FILE, {});

    console.log("Tracky initialized!");
  } else {
    console.log("Already initialized");
  }
}

// 🔹 SAVE
async function saveChanges(files) {
  if (!fs.existsSync(TRACKY_DIR)) {
    console.log("Run tracky start first");
    return;
  }

  const history = fs.readJsonSync(HISTORY_FILE);
  const oldHashes = fs.readJsonSync(HASH_FILE);

  let targetFiles = [];

  if (!files || files.length === 0 || files.includes(".")) {
    targetFiles = getAllFiles(process.cwd());
  } else {
    targetFiles = files.map((f) => path.resolve(f));
  }

  targetFiles = targetFiles.filter((file) => {
    if (!fs.existsSync(file)) {
      console.log(` File not found: ${file}`);
      return false;
    }
    return true;
  });

  let newHashes = { ...oldHashes };
  let changedFiles = [];

  targetFiles.forEach((file) => {
    const hash = getFileHash(file);
    newHashes[file] = hash;

    if (oldHashes[file] !== hash) {
      changedFiles.push(file);
    }
  });

  if (changedFiles.length === 0) {
    console.log("⚠️ No changes detected");
    return;
  }

  const version = history.length + 1;
  const versionPath = path.join(VERSION_DIR, `v${version}`);

  fs.mkdirSync(versionPath);

  changedFiles.forEach((file) => {
    const relative = path.relative(process.cwd(), file);
    const dest = path.join(versionPath, relative);

    fs.ensureDirSync(path.dirname(dest));
    fs.copyFileSync(file, dest);
  });

  history.push({
    version,
    message: `Saved ${changedFiles.length} file(s)`,
    timestamp: new Date(),
    files: changedFiles,
  });

  fs.writeJsonSync(HISTORY_FILE, history, { spaces: 2 });
  fs.writeJsonSync(HASH_FILE, newHashes, { spaces: 2 });

  console.log(` Saved v${version}`);
}

// 🔹 STATUS
async function showStatus() {
  if (!fs.existsSync(HASH_FILE)) {
    console.log("Run tracky start first");
    return;
  }

  const oldHashes = fs.readJsonSync(HASH_FILE);
  const files = getAllFiles(process.cwd());

  let changed = [];

  files.forEach((file) => {
    const hash = getFileHash(file);
    if (oldHashes[file] !== hash) {
      changed.push(file);
    }
  });

  if (changed.length === 0) {
    console.log("No changes");
  } else {
    console.log("\nChanged files:");
    changed.forEach((f) => console.log(f));
  }
}

// 🔹 HISTORY
async function showHistory() {
  const history = fs.readJsonSync(HISTORY_FILE);

  if (history.length === 0) {
    console.log("No versions yet");
    return;
  }

  console.log("\n Version History:\n");

  history.forEach((v) => {
    console.log(`[v${v.version}] ${v.message}`);
  });
}

// 🔹 SAFE RESTORE (NO DELETE)
async function restoreVersion(version) {
  const versionPath = path.join(VERSION_DIR, `v${version}`);

  if (!fs.existsSync(versionPath)) {
    console.log("Version not found");
    return;
  }

  fs.copySync(versionPath, process.cwd(), {
    overwrite: true,
  });

  console.log(`Restored v${version} (safe mode)`);
}

module.exports = {
  startProject,
  saveChanges,
  showHistory,
  restoreVersion,
  showStatus,
};