// Renders the "All work" page from data/work-items.json.
// This is the starting point of the assignment: change anything you like.

const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

let allItems = [];
let people = [];
let clients = [];
let today = "";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}


function isOverdue(item) {
  return item.status !== "done" && item.due < today;
}


function daysUntil(date) {
  const start = new Date(`${today}T00:00:00Z`);
  const end = new Date(`${date}T00:00:00Z`);

  return Math.round((end - start) / 86400000);
}

