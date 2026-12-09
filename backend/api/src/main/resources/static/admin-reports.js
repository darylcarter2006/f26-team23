// Admin reports page: moderates reports (change their status) and reviews (delete them).

const adminErrorBanner = document.getElementById("adminErrorBanner");
const adminSuccessBanner = document.getElementById("adminSuccessBanner");
const adminContentContainer = document.getElementById("adminContentContainer");
const reviewsContainer = document.getElementById("reviewsContainer");
const statusFilterSelect = document.getElementById("statusFilterSelect");

const REPORT_DECISIONS = ["REVIEWED", "DISMISSED", "ACTIONED"];

// Shows an error message and hides any success message.
function showAdminError(message) {
  hideBanner(adminSuccessBanner);
  showBannerMessage(adminErrorBanner, message);
}

// Changes the status of a report and reloads the list.
async function changeReportStatus(report, newStatus) {
  hideBanner(adminErrorBanner);
  try {
    await sendApiRequest("/api/reports/" + report.id, buildAdminRequestOptions("PUT", { status: newStatus }));
    showBannerMessage(adminSuccessBanner, "Report marked " + newStatus + ".");
    loadReports();
  } catch (statusError) {
    showAdminError(statusError.message);
  }
}

// Creates one table row for a report.
function createReportRow(report) {
  const actionsCell = createElementWithText("td", "row-actions");
  REPORT_DECISIONS.forEach((decision) => actionsCell.appendChild(
    createActionButton(decision.charAt(0) + decision.slice(1).toLowerCase(), "small-button", () => changeReportStatus(report, decision))));
  const statusCell = document.createElement("td");
  statusCell.appendChild(createElementWithText("span", "status-badge", report.status));
  const row = document.createElement("tr");
  row.append(
    createElementWithText("td", "", report.reason), statusCell,
    createElementWithText("td", "", report.transactionId ? "Transaction " + report.transactionId.slice(0, 8) : "Conversation " + report.conversationId.slice(0, 8)),
    createElementWithText("td", "", formatTimestamp(report.createdAt)), actionsCell
  );
  return row;
}

// Loads reports with the selected status filter.
async function loadReports() {
  const statusQuery = statusFilterSelect.value ? "?status=" + statusFilterSelect.value : "";
  try {
    const reports = await sendApiRequest("/api/reports" + statusQuery, buildAdminRequestOptions("GET"));
    if (reports.length === 0) {
      adminContentContainer.replaceChildren(createElementWithText("p", "muted-text", "No reports match this filter."));
      return;
    }
    const headerRow = document.createElement("tr");
    ["Reason", "Status", "About", "Filed", "Decision"].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
    const table = createElementWithText("table", "data-table");
    table.append(headerRow, ...reports.map(createReportRow));
    adminContentContainer.replaceChildren(table);
  } catch (loadError) {
    showAdminError(loadError.message);
  }
}

// Deletes a review and reloads the list.
async function deleteReview(review) {
  hideBanner(adminErrorBanner);
  try {
    await sendApiRequest("/api/reviews/" + review.id, buildAdminRequestOptions("DELETE"));
    showBannerMessage(adminSuccessBanner, "Review deleted.");
    loadReviews();
  } catch (deleteError) {
    showAdminError(deleteError.message);
  }
}

// Creates one table row for a review.
function createReviewRow(review) {
  const actionsCell = document.createElement("td");
  actionsCell.appendChild(createActionButton("Delete", "small-button danger", () => deleteReview(review)));
  const row = document.createElement("tr");
  row.append(
    createElementWithText("td", "", review.rating + "/5"), createElementWithText("td", "", review.reviewerName),
    createElementWithText("td", "", review.comment || ""), createElementWithText("td", "", formatTimestamp(review.createdAt)), actionsCell
  );
  return row;
}

// Loads every review so the admin can remove abusive ones.
async function loadReviews() {
  try {
    const reviews = await sendApiRequest("/api/reviews", buildAdminRequestOptions("GET"));
    if (reviews.length === 0) {
      reviewsContainer.replaceChildren(createElementWithText("p", "muted-text", "There are no reviews yet."));
      return;
    }
    const headerRow = document.createElement("tr");
    ["Rating", "Reviewer", "Comment", "Posted", ""].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
    const table = createElementWithText("table", "data-table");
    table.append(headerRow, ...reviews.map(createReviewRow));
    reviewsContainer.replaceChildren(table);
  } catch (loadError) {
    showAdminError(loadError.message);
  }
}

statusFilterSelect.addEventListener("change", loadReports);
loadReports();
loadReviews();
