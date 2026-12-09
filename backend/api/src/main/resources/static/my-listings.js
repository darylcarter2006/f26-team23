// My Listings page: shows the current user's listings with their status and lets them mark a live one as sold.

const myListingsContainer = document.getElementById("myListingsContainer");
const myListingsErrorBanner = document.getElementById("myListingsErrorBanner");
const myListingsSuccessBanner = document.getElementById("myListingsSuccessBanner");

// Marks the listing as sold and reloads the list.
async function markListingAsSold(listing) {
  hideBanner(myListingsErrorBanner);
  try {
    await sendApiRequest("/api/listings/" + listing.id + "/sold?userId=" + getCurrentUserId(), buildJsonRequestOptions("PUT"));
    showBannerMessage(myListingsSuccessBanner, '"' + listing.title + '" is marked as sold.');
    loadMyListings();
  } catch (soldError) {
    hideBanner(myListingsSuccessBanner);
    showBannerMessage(myListingsErrorBanner, soldError.message);
  }
}

// Creates one table row for a listing.
function createListingRow(listing) {
  const titleLink = createElementWithText("a", "", listing.title);
  titleLink.href = "listing.html?id=" + encodeURIComponent(listing.id);
  const titleCell = document.createElement("td");
  titleCell.appendChild(titleLink);
  const actionsCell = document.createElement("td");
  if (listing.status === "LIVE") {
    actionsCell.appendChild(createActionButton("Mark as sold", "small-button", () => markListingAsSold(listing)));
  }
  const row = document.createElement("tr");
  row.append(
    titleCell,
    createElementWithText("td", "", "$" + listing.price),
    createElementWithText("td", "", listing.categoryName || "Uncategorized"),
    createElementWithText("td", "", ""),
    actionsCell
  );
  row.children[3].appendChild(createElementWithText("span", "status-badge", listing.status));
  return row;
}

// Shows the listings table, or a message when the user has none.
function renderMyListings(listings) {
  if (listings.length === 0) {
    myListingsContainer.replaceChildren(createElementWithText("p", "muted-text", "You have no listings yet."));
    return;
  }
  const headerRow = document.createElement("tr");
  ["Title", "Price", "Category", "Status", ""].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
  const table = createElementWithText("table", "data-table");
  table.append(headerRow, ...listings.map(createListingRow));
  myListingsContainer.replaceChildren(table);
}

// Loads the current user's listings from the API.
async function loadMyListings() {
  try {
    renderMyListings(await sendApiRequest("/api/users/" + getCurrentUserId() + "/listings"));
  } catch (loadError) {
    showBannerMessage(myListingsErrorBanner, loadError.message);
  }
}

loadMyListings();
