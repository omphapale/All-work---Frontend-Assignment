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

function getPerson(initials) {
  return people.find(person => person.initials === initials);
}


function getOwnerNames(item) {
  return item.owners
    .map(initials => getPerson(initials)?.name || initials)
    .join(", ");
}


function getPriorityRank(priority) {
  return {
    urgent: 0,
    high: 1,
    normal: 2,
    low: 3
  }[priority] ?? 4;
}


function getTaskUrgency(item) {
  if (isOverdue(item)) return 0;
  if (item.status === "blocked") return 1;
  if (item.priority === "urgent") return 2;
  return 3;
}

async function loadData() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch("data/work-items.json"),
      fetch("data/people-and-clients.json")
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Unable to load project data.");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    today = workData.today;
    allItems = workData.items;
    people = peopleData.people;
    clients = peopleData.clients;

    initializeDashboard();

  } catch (error) {
    console.error(error);

    document.querySelector(".main").innerHTML = `
      <div class="error-state">
        <h2>Unable to load dashboard</h2>
        <p>Please check your JSON files and run the project using a local server.</p>
      </div>
    `;
  }
}

function initializeDashboard() {
  renderHeader();
  renderStats();
  renderAttention();
  renderPriorities();
  renderTeam();
  renderClientLinks();
  renderFilters();
  renderTable(allItems);
  setupSearchAndFilters();
  setupTheme();
}

function renderHeader() {
  const date = new Date(`${today}T00:00:00Z`);

  document.getElementById("today-label").textContent =
    date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    });

  document.getElementById("greeting").textContent =
    "Good morning, Riya.";

  document.getElementById("subtitle").textContent =
    `${allItems.length} work items across ${clients.length} clients`;
}

function renderStats() {
  const total = allItems.length;

  const inProgress = allItems.filter(
    item => item.status === "in_progress"
  ).length;

  const overdue = allItems.filter(isOverdue).length;

  const blocked = allItems.filter(
    item => item.status === "blocked"
  ).length;

  document.getElementById("total-count").textContent = total;

  document.getElementById("progress-count").textContent =
    inProgress;

  document.getElementById("overdue-count").textContent =
    overdue;

  document.getElementById("blocked-count").textContent =
    blocked;
}
