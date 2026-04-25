#!/usr/bin/env node

// devnote - A simple CLI tool to save developer notes from the terminal
// Usage: node index.js <command> [options]

const fs = require("fs");
const path = require("path");
const os = require("os");

// Where notes are stored (in user's home directory)
const NOTES_FILE = path.join(os.homedir(), ".devnotes.json");

// ─── Helpers ────────────────────────────────────────────────────────────────

function loadNotes() {
  if (!fs.existsSync(NOTES_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveNotes(notes) {
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
}

function generateId() {
  return Date.now().toString(36);
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

function printNote(note) {
  console.log(`\n  [${note.id}] ${note.text}`);
  if (note.tag) console.log(`        🏷  #${note.tag}`);
  console.log(`        🕐  ${formatDate(note.createdAt)}`);
}

// ─── Commands ────────────────────────────────────────────────────────────────

function addNote(args) {
  const tagIndex = args.indexOf("--tag");
  let tag = null;
  let textArgs = [...args];

  if (tagIndex !== -1) {
    tag = args[tagIndex + 1];
    textArgs.splice(tagIndex, 2);
  }

  const text = textArgs.join(" ").trim();

  if (!text) {
    console.log('❌  Please provide a note. Example: devnote add "fix the login bug"');
    return;
  }

  const notes = loadNotes();
  const newNote = {
    id: generateId(),
    text,
    tag: tag || null,
    createdAt: new Date().toISOString(),
  };

  notes.push(newNote);
  saveNotes(notes);

  console.log(`\n✅  Note saved! [${newNote.id}]`);
  if (tag) console.log(`    Tagged as: #${tag}`);
}

function listNotes(args) {
  const tagIndex = args.indexOf("--tag");
  let filterTag = null;

  if (tagIndex !== -1) {
    filterTag = args[tagIndex + 1];
  }

  let notes = loadNotes();

  if (filterTag) {
    notes = notes.filter((n) => n.tag === filterTag);
    console.log(`\n📋  Notes tagged #${filterTag}:`);
  } else {
    console.log(`\n📋  All notes (${notes.length} total):`);
  }

  if (notes.length === 0) {
    console.log("    No notes found.\n");
    return;
  }

  notes.forEach(printNote);
  console.log("");
}

function deleteNote(args) {
  const id = args[0];

  if (!id) {
    console.log("❌  Please provide a note ID. Example: devnote delete abc123");
    return;
  }

  const notes = loadNotes();
  const index = notes.findIndex((n) => n.id === id);

  if (index === -1) {
    console.log(`❌  No note found with ID: ${id}`);
    return;
  }

  const deleted = notes.splice(index, 1)[0];
  saveNotes(notes);

  console.log(`\n🗑  Deleted note [${deleted.id}]: "${deleted.text}"\n`);
}

function searchNotes(args) {
  const keyword = args.join(" ").toLowerCase().trim();

  if (!keyword) {
    console.log("❌  Please provide a search term. Example: devnote search login");
    return;
  }

  const notes = loadNotes();
  const results = notes.filter(
    (n) =>
      n.text.toLowerCase().includes(keyword) ||
      (n.tag && n.tag.toLowerCase().includes(keyword))
  );

  console.log(`\n🔍  Search results for "${keyword}" (${results.length} found):`);

  if (results.length === 0) {
    console.log("    No matching notes.\n");
    return;
  }

  results.forEach(printNote);
  console.log("");
}

function clearNotes() {
  saveNotes([]);
  console.log("\n🧹  All notes cleared.\n");
}

function showHelp() {
  console.log(`
  devnote - Save developer notes from your terminal 📝

  Usage:
    devnote add "your note"             Add a new note
    devnote add "your note" --tag js    Add a note with a tag
    devnote list                        List all notes
    devnote list --tag js               List notes by tag
    devnote search <keyword>            Search notes by keyword
    devnote delete <id>                 Delete a note by ID
    devnote clear                       Delete all notes
    devnote help                        Show this help message

  Examples:
    devnote add "fix the navbar on mobile" --tag css
    devnote add "npm run dev to start the server" --tag setup
    devnote list --tag css
    devnote search navbar
    devnote delete lx4k2a
  `);
}

// ─── Main ────────────────────────────────────────────────────────────────────

const [, , command, ...rest] = process.argv;

switch (command) {
  case "add":
    addNote(rest);
    break;
  case "list":
    listNotes(rest);
    break;
  case "delete":
    deleteNote(rest);
    break;
  case "search":
    searchNotes(rest);
    break;
  case "clear":
    clearNotes();
    break;
  case "help":
  case "--help":
  case "-h":
    showHelp();
    break;
  default:
    console.log('\n  ⚡ devnote — type "devnote help" to see all commands\n');
}
