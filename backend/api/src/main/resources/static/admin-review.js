// Admin listing review page: shows listings waiting for review and lets the admin approve or reject them.

const adminErrorBanner = document.getElementById("adminErrorBanner");
const adminSuccessBanner = document.getElementById("adminSuccessBanner");
const adminContentContainer = document.getElementById("adminContentContainer");

const DECISION_PAST_TENSE = { approve: "approved", reject: "rejected" };

// Approves or rejects a listing and reloads the queue.
async function decideListing(listing, decision) {
  hideBanner(adminErrorBanner);
  try {
    await sendApiRequest("/api/listings/" + listing.id + "/" + decision, buildAdminRequestOptions("PUT"));
    showBannerMessage(adminSuccessBanner, '"' + listing.title + '" was ' + DECISION_PAST_TENSE[decision] + ".");
    loadPendingListings();
  } catch (decisionError) {
    hideBanner(adminSuccessBanner);
    showBannerMessage(adminErrorBanner, decisionError.message);
  }
}

// Creates one table row for a pending listing.
function createPendingListingRow(listing) {
  const titleLink = createElementWithText("a", "", listing.title);
  titleLink.href = "listing.html?id=" + encodeURIComponent(listing.id);
  const titleCell = document.createElement("td");
  titleCell.appendChild(titleLink);
  const actionsCell = createElementWithText("td", "row-actions");
  actionsCell.append(
    createActionButton("Approve", "small-button", () => decideListing(listing, "approve")),
    createActionButton("Reject", "small-button danger", () => decideListing(listing, "reject"))
  );
  const row = document.createElement("tr");
  row.append(
    titleCell, createElementWithText("td", "", listing.sellerName), createElementWithText("td", "", "$" + listing.price),
    createElementWithText("td", "", listing.categoryName || "Uncategorized"),
    createElementWithText("td", "", formatTimestamp(listing.createdAt)), actionsCell
  );
  return row;
}

// Shows the queue, or a message when nothing is waiting.
function renderPendingListings(listings) {
  if (listings.length === 0) {
    adminContentContainer.replaceChildren(createElementWithText("p", "muted-text", "No listings are waiting for review."));
    return;
  }
  const headerRow = document.createElement("tr");
  ["Title", "Seller", "Price", "Category", "Submitted", "Actions"].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
  const table = createElementWithText("table", "data-table");
  table.append(headerRow, ...listings.map(createPendingListingRow));
  adminContentContainer.replaceChildren(table);
}

// Loads the pending listings from the API.
async function loadPendingListings() {
  try {
    renderPendingListings(await sendApiRequest("/api/listings/pending", buildAdminRequestOptions("GET")));
  } catch (loadError) {
    showBannerMessage(adminErrorBanner, loadError.message);
  }
}

loadPendingListings();
