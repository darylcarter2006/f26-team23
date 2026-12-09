// Admin tasks page: shows the review-bombing and serial-bad-reviewer tasks the system created, and lets the admin resolve them.

const adminErrorBanner = document.getElementById("adminErrorBanner");
const adminSuccessBanner = document.getElementById("adminSuccessBanner");
const adminContentContainer = document.getElementById("adminContentContainer");
const statusFilterSelect = document.getElementById("statusFilterSelect");

const TASK_TYPE_LABELS = { REVIEW_BOMBING: "Review-bombing on a vendor", SERIAL_BAD_REVIEWER: "Serial bad reviewer" };

// Marks a task as resolved and reloads the list.
async function resolveTask(task) {
  hideBanner(adminErrorBanner);
  try {
    await sendApiRequest("/api/admin-tasks/" + task.id + "/resolve", buildAdminRequestOptions("PUT"));
    showBannerMessage(adminSuccessBanner, "Task resolved.");
    loadTasks();
  } catch (resolveError) {
    hideBanner(adminSuccessBanner);
    showBannerMessage(adminErrorBanner, resolveError.message);
  }
}

// Creates one table row for a task.
function createTaskRow(task) {
  const actionsCell = document.createElement("td");
  if (task.status === "OPEN") {
    actionsCell.appendChild(createActionButton("Resolve", "small-button", () => resolveTask(task)));
  }
  const statusCell = document.createElement("td");
  statusCell.appendChild(createElementWithText("span", "status-badge", task.status));
  const row = document.createElement("tr");
  row.append(
    createElementWithText("td", "", TASK_TYPE_LABELS[task.type] || task.type), createElementWithText("td", "", task.note || ""),
    statusCell, createElementWithText("td", "", formatTimestamp(task.createdAt)), actionsCell
  );
  return row;
}

// Loads tasks with the selected status filter.
async function loadTasks() {
  hideBanner(adminErrorBanner);
  const statusQuery = statusFilterSelect.value ? "?status=" + statusFilterSelect.value : "";
  try {
    const tasks = await sendApiRequest("/api/admin-tasks" + statusQuery, buildAdminRequestOptions("GET"));
    if (tasks.length === 0) {
      adminContentContainer.replaceChildren(createElementWithText("p", "muted-text", "No tasks match this filter."));
      return;
    }
    const headerRow = document.createElement("tr");
    ["Type", "Details", "Status", "Created", ""].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
    const table = createElementWithText("table", "data-table");
    table.append(headerRow, ...tasks.map(createTaskRow));
    adminContentContainer.replaceChildren(table);
  } catch (loadError) {
    showBannerMessage(adminErrorBanner, loadError.message);
  }
}

statusFilterSelect.addEventListener("change", loadTasks);
loadTasks();
