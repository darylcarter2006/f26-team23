// Admin users page: lists accounts and lets the admin restrict, ban or restore them.

const adminErrorBanner = document.getElementById("adminErrorBanner");
const adminSuccessBanner = document.getElementById("adminSuccessBanner");
const adminContentContainer = document.getElementById("adminContentContainer");
const statusFilterSelect = document.getElementById("statusFilterSelect");

// Sets the account status of a user and reloads the table.
async function changeUserStatus(user, newStatus) {
  hideBanner(adminSuccessBanner);
  try {
    await sendApiRequest("/api/users/" + user.id + "/status", buildAdminRequestOptions("PUT", { status: newStatus }));
    showBannerMessage(adminSuccessBanner, user.email + " is now " + newStatus + ".");
    loadUsers();
  } catch (statusError) {
    showBannerMessage(adminErrorBanner, statusError.message);
  }
}

// Creates one table row for a user, with status buttons (admins cannot be changed).
function createUserRow(user) {
  const actionsCell = createElementWithText("td", "row-actions");
  if (user.role !== "ADMIN") {
    actionsCell.append(
      createActionButton("Restrict", "small-button", () => changeUserStatus(user, "RESTRICTED")),
      createActionButton("Ban", "small-button danger", () => changeUserStatus(user, "BANNED")),
      createActionButton("Restore", "small-button", () => changeUserStatus(user, "ACTIVE"))
    );
  }
  const statusCell = document.createElement("td");
  statusCell.appendChild(createElementWithText("span", "status-badge", user.status));
  const row = document.createElement("tr");
  row.append(
    createElementWithText("td", "", user.email), createElementWithText("td", "", user.displayName || ""),
    createElementWithText("td", "", user.role), statusCell,
    createElementWithText("td", "", user.eduVerifiedAt ? "Yes" : "No"), actionsCell
  );
  return row;
}

// Shows the users table, or a message when no users match.
function renderUsers(users) {
  if (users.length === 0) {
    adminContentContainer.replaceChildren(createElementWithText("p", "muted-text", "No users match this filter."));
    return;
  }
  const headerRow = document.createElement("tr");
  ["Email", "Name", "Role", "Status", ".edu verified", "Actions"].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
  const table = createElementWithText("table", "data-table");
  table.append(headerRow, ...users.map(createUserRow));
  adminContentContainer.replaceChildren(table);
}

// Loads users with the selected status filter.
async function loadUsers() {
  hideBanner(adminErrorBanner);
  const statusQuery = statusFilterSelect.value ? "?status=" + statusFilterSelect.value : "";
  try {
    renderUsers(await sendApiRequest("/api/users" + statusQuery, buildAdminRequestOptions("GET")));
  } catch (loadError) {
    showBannerMessage(adminErrorBanner, loadError.message);
  }
}

statusFilterSelect.addEventListener("change", loadUsers);
loadUsers();
