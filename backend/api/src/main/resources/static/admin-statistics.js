// Admin statistics page: shows platform usage numbers from the statistics endpoint.

const adminErrorBanner = document.getElementById("adminErrorBanner");
const adminContentContainer = document.getElementById("adminContentContainer");

// Creates one number tile.
function createStatTile(label, value) {
  const tile = createElementWithText("div", "stat-tile");
  tile.append(createElementWithText("div", "stat-number", value), createElementWithText("div", "muted-text", label));
  return tile;
}

// Creates a small table from rows of [name, count] pairs.
function createCountTable(title, countRows) {
  const box = createElementWithText("div", "card-box");
  box.appendChild(createElementWithText("h2", "", title));
  if (countRows.length === 0) {
    box.appendChild(createElementWithText("p", "muted-text", "Nothing yet."));
    return box;
  }
  const table = createElementWithText("table", "data-table");
  countRows.forEach(([name, count]) => {
    const row = document.createElement("tr");
    row.append(createElementWithText("td", "", name), createElementWithText("td", "", count));
    table.appendChild(row);
  });
  box.appendChild(table);
  return box;
}

// Shows the platform numbers as tiles and tables.
function renderStatistics(statistics) {
  const tiles = createElementWithText("div", "stat-grid");
  tiles.append(
    createStatTile("Total users", statistics.totalUsers),
    createStatTile("Active users, last 30 days", statistics.activeUsersLast30Days),
    createStatTile("New signups, last 30 days", statistics.newSignupsLast30Days),
    createStatTile("Listings waiting for review", statistics.pendingListings),
    createStatTile("Vendor applications waiting", statistics.pendingVendorApplications),
    createStatTile("Open admin tasks", statistics.openAdminTasks)
  );
  adminContentContainer.replaceChildren(
    tiles,
    createCountTable("Signups per day", statistics.signupsPerDay.map((day) => [day.date, day.count])),
    createCountTable("Reports by status", Object.entries(statistics.reportsByStatus)),
    createCountTable("Most active categories", statistics.mostActiveCategories.map((category) => [category.name, category.count])),
    createCountTable("Most active vendors", statistics.mostActiveVendors.map((vendor) => [vendor.name, vendor.count]))
  );
}

// Loads the statistics from the API.
async function loadStatistics() {
  try {
    renderStatistics(await sendApiRequest("/api/statistics", buildAdminRequestOptions("GET")));
  } catch (loadError) {
    showBannerMessage(adminErrorBanner, loadError.message);
  }
}

loadStatistics();
