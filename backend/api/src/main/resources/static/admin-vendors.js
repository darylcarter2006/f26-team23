// Admin vendors page: lists vendors and lets the admin hide or restore all of a vendor's products.

const adminErrorBanner = document.getElementById("adminErrorBanner");
const adminSuccessBanner = document.getElementById("adminSuccessBanner");
const adminContentContainer = document.getElementById("adminContentContainer");

// Hides or restores a vendor's products and shows how many changed.
async function changeVendorVisibility(vendor, action) {
  hideBanner(adminErrorBanner);
  try {
    const result = await sendApiRequest("/api/vendors/" + vendor.id + "/" + action, buildAdminRequestOptions("PUT"));
    const changedCount = result.productsHidden !== undefined ? result.productsHidden : result.productsRestored;
    const verb = action === "hide" ? "hidden" : "restored";
    showBannerMessage(adminSuccessBanner, changedCount + " products " + verb + " for " + vendor.businessName + ".");
  } catch (visibilityError) {
    hideBanner(adminSuccessBanner);
    showBannerMessage(adminErrorBanner, visibilityError.message);
  }
}

// Creates one table row for a vendor.
function createVendorRow(vendor) {
  const actionsCell = createElementWithText("td", "row-actions");
  actionsCell.append(
    createActionButton("Hide products", "small-button danger", () => changeVendorVisibility(vendor, "hide")),
    createActionButton("Restore products", "small-button", () => changeVendorVisibility(vendor, "unhide"))
  );
  const row = document.createElement("tr");
  row.append(
    createElementWithText("td", "", vendor.businessName), createElementWithText("td", "", vendor.businessDescription || ""),
    createElementWithText("td", "", formatTimestamp(vendor.createdAt)), actionsCell
  );
  return row;
}

// Loads vendors and shows them in a table, or a message when there are none.
async function loadVendors() {
  try {
    const vendors = await sendApiRequest("/api/vendors");
    if (vendors.length === 0) {
      adminContentContainer.replaceChildren(createElementWithText("p", "muted-text", "There are no vendors yet."));
      return;
    }
    const headerRow = document.createElement("tr");
    ["Business", "Description", "Since", "Actions"].forEach((heading) => headerRow.appendChild(createElementWithText("th", "", heading)));
    const table = createElementWithText("table", "data-table");
    table.append(headerRow, ...vendors.map(createVendorRow));
    adminContentContainer.replaceChildren(table);
  } catch (loadError) {
    showBannerMessage(adminErrorBanner, loadError.message);
  }
}

loadVendors();
