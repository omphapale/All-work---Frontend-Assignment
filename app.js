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

function renderAttention() {
  const attentionItems = allItems
    .filter(item =>
      item.status !== "done" &&
      (
        isOverdue(item) ||
        item.status === "blocked" ||
        item.priority === "urgent"
      )
    )
    .sort((a, b) => {
      return getTaskUrgency(a) - getTaskUrgency(b)
        || a.due.localeCompare(b.due);
    });

  const container = document.getElementById("attention-list");

  document.getElementById("attention-count").textContent =
    `${attentionItems.length} items`;

  if (attentionItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>All clear!</h3>
        <p>No overdue, blocked or urgent active work.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = attentionItems.slice(0, 6).map(item => {
    let reason = "";

    if (isOverdue(item)) {
      reason = "Overdue";
    } else if (item.status === "blocked") {
      reason = "Blocked";
    } else {
      reason = "Urgent priority";
    }

    return `
      <article class="attention-item">

        <div class="attention-indicator ${isOverdue(item) ? "overdue" : item.status === "blocked" ? "blocked" : "urgent"}"></div>

        <div class="attention-content">
          <h3>${escapeHtml(item.title)}</h3>

          <p>
            ${escapeHtml(item.client)} ·
            ${escapeHtml(item.brand)}
          </p>
        </div>

        <div class="attention-meta">
          <span class="priority ${escapeHtml(item.priority)}">
            ${escapeHtml(item.priority)}
          </span>

          <span class="due ${isOverdue(item) ? "is-overdue" : ""}">
            ${formatDue(item.due)}
          </span>

          <span class="attention-reason">
            ${reason}
          </span>
        </div>

      </article>
    `;
  }).join("");

  if (attentionItems.length > 6) {
    container.innerHTML += `
      <a href="#all-work" class="view-all">
        View all ${attentionItems.length} attention items →
      </a>
    `;
  }
}

function renderPriorities() {
  const priorityItems = allItems
    .filter(item => {
      const days = daysUntil(item.due);

      return item.status !== "done" &&
        days >= 0 &&
        days <= 7;
    })
    .sort((a, b) => {
      return a.due.localeCompare(b.due)
        || getPriorityRank(a.priority) - getPriorityRank(b.priority);
    });

  const container = document.getElementById("priority-list");

  if (priorityItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No upcoming tasks</h3>
        <p>There is no active work due in the next seven days.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = priorityItems.slice(0, 8).map(item => {
    const days = daysUntil(item.due);

    let dueLabel = "";

    if (days === 0) {
      dueLabel = "Due today";
    } else if (days === 1) {
      dueLabel = "Due tomorrow";
    } else {
      dueLabel = `Due in ${days} days`;
    }

    return `
      <article class="priority-item">

        <div class="priority-date">
          <strong>${item.due.slice(8, 10)}</strong>
          <span>${MONTHS[Number(item.due.slice(5, 7)) - 1]}</span>
        </div>

        <div class="priority-content">
          <h3>${escapeHtml(item.title)}</h3>

          <p>
            ${escapeHtml(item.client)} ·
            ${escapeHtml(getOwnerNames(item))}
          </p>
        </div>

        <div class="priority-meta">
          <span class="status ${escapeHtml(item.status)}">
            ${STATUS_LABELS[item.status]}
          </span>

          <span class="due-label">${dueLabel}</span>
        </div>

      </article>
    `;
  }).join("");

  if (priorityItems.length > 8) {
    container.innerHTML += `
      <a href="#all-work" class="view-all">
        View all ${priorityItems.length} upcoming tasks →
      </a>
    `;
  }
}

function renderTeam() {
  const container = document.getElementById("team-grid");

  const workload = people.map(person => {
    const assigned = allItems.filter(item =>
      item.owners.includes(person.initials) &&
      item.status !== "done"
    );

    const completed = allItems.filter(item =>
      item.owners.includes(person.initials) &&
      item.status === "done"
    );

    const overdue = assigned.filter(isOverdue).length;

    return {
      ...person,
      active: assigned.length,
      completed: completed.length,
      overdue
    };
  }).sort((a, b) => b.active - a.active);

  container.innerHTML = workload.map(person => `
    <article class="team-card">

      <div class="team-member">

        <div class="team-avatar">
          ${escapeHtml(person.initials)}
        </div>

        <div>
          <h3>${escapeHtml(person.name)}</h3>
          <p>${escapeHtml(person.role)}</p>
        </div>

      </div>

      <div class="team-stats">

        <div>
          <strong>${person.active}</strong>
          <span>Active</span>
        </div>

        <div>
          <strong>${person.completed}</strong>
          <span>Done</span>
        </div>

        <div>
          <strong class="${person.overdue ? "danger-text" : ""}">
            ${person.overdue}
          </strong>
          <span>Overdue</span>
        </div>

      </div>

    </article>
  `).join("");
}

function renderClientLinks() {
  const container = document.getElementById("client-links");

  container.innerHTML = clients.map(client => `
    <a
      class="nav-link client-link"
      href="#all-work"
      data-client="${escapeHtml(client.name)}">
      <span>◇</span>
      ${escapeHtml(client.name)}
    </a>
  `).join("");

  container.addEventListener("click", event => {
    const link = event.target.closest("[data-client]");

    if (!link) return;

    event.preventDefault();

    document.getElementById("client-filter").value =
      link.dataset.client;

    renderTable(getFilteredItems());
    document.getElementById("all-work").scrollIntoView({
      behavior: "smooth"
    });
  });
}

function renderFilters() {
  const filter = document.getElementById("client-filter");

  filter.innerHTML += clients.map(client => `
    <option value="${escapeHtml(client.name)}">
      ${escapeHtml(client.name)}
    </option>
  `).join("");
}

function getFilteredItems() {
  const search = document.getElementById("search-input")
    .value.trim().toLowerCase();

  const status = document.getElementById("status-filter").value;

  const priority = document.getElementById("priority-filter").value;

  const client = document.getElementById("client-filter").value;

  return allItems.filter(item => {
    const searchable = [
      item.id,
      item.title,
      item.client,
      item.brand,
      item.type,
      getOwnerNames(item),
      item.owners.join(" ")
    ].join(" ").toLowerCase();

    return (
      searchable.includes(search) &&
      (status === "all" || item.status === status) &&
      (priority === "all" || item.priority === priority) &&
      (client === "all" || item.client === client)
    );
  });
}


function setupSearchAndFilters() {
  [
    "search-input",
    "status-filter",
    "priority-filter",
    "client-filter"
  ].forEach(id => {
    const element = document.getElementById(id);

    element.addEventListener(
      id === "search-input" ? "input" : "change",
      () => renderTable(getFilteredItems())
    );
  });
}

function renderTable(items) {
  const container = document.getElementById("rows");
  const emptyState = document.getElementById("empty-state");
  const footer = document.getElementById("table-footer");

  emptyState.hidden = items.length !== 0;

  container.innerHTML = items.map(item => `
    <tr class="${item.status === "done" ? "is-done" : ""}">

      <td class="id">
        ${escapeHtml(item.id)}
      </td>

      <td class="title">
        ${escapeHtml(item.title)}
      </td>

      <td class="client">
        <strong>${escapeHtml(item.client)}</strong>
        <small class="table-brand">
          ${escapeHtml(item.brand)}
        </small>
      </td>

      <td>
        <span class="status ${escapeHtml(item.status)}">
          ${STATUS_LABELS[item.status]}
        </span>
      </td>

      <td>
        <span class="priority ${escapeHtml(item.priority)}">
          ${escapeHtml(item.priority)}
        </span>
      </td>

      <td class="owners">
        ${item.owners.map(initials => `
          <span class="owner-avatar" title="${escapeHtml(getPerson(initials)?.name || initials)}">
            ${escapeHtml(initials)}
          </span>
        `).join("")}
      </td>

      <td class="due ${isOverdue(item) ? "is-overdue" : ""}">
        ${formatDue(item.due)}
        ${isOverdue(item) ? '<small class="overdue-label">Overdue</small>' : ""}
      </td>

    </tr>
  `).join("");

  footer.textContent =
    `Showing ${items.length} of ${allItems.length} work items`;
}

function setupTheme() {
  const button = document.getElementById("theme-toggle");

  const savedTheme = localStorage.getItem("workspace-theme");

  if (savedTheme) {
    document.documentElement.dataset.theme = savedTheme;
  }

  updateThemeButton();

  button.addEventListener("click", () => {
    const currentTheme =
      document.documentElement.dataset.theme || "light";

    const nextTheme =
      currentTheme === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = nextTheme;

    localStorage.setItem("workspace-theme", nextTheme);

    updateThemeButton();
  });
}

function updateThemeButton() {
  const button = document.getElementById("theme-toggle");

  const isDark =
    document.documentElement.dataset.theme === "dark";

  button.textContent = isDark ? "☀" : "☾";

  button.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

loadData();
