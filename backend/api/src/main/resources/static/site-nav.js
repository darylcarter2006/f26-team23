// Shared navigation: customer links, admin links, vendor links and the "Acting as" user switcher.

const CUSTOMER_LINKS = [
  { label: "Home", href: "index.html" },
  { label: "Create Listing", href: "create-listing.html" },
  { label: "My Listings", href: "my-listings.html" },
  { label: "My Transactions", href: "my-transactions.html" },
  { label: "Profile", href: "profile.html" },
];

const VENDOR_LINKS = [
  { label: "Become a Vendor", href: "vendor-apply.html" },
  { label: "Vendor Products", href: "vendor-products.html" },
  { label: "Vendor Profile", href: "vendor-profile.html" },
];

const ADMIN_LINKS = [
  { label: "Users", href: "admin-users.html" },
  { label: "Listing Review", href: "admin-review.html" },
  { label: "Vendors", href: "admin-vendors.html" },
  { label: "Reports", href: "admin-reports.html" },
  { label: "Tasks", href: "admin-tasks.html" },
  { label: "Statistics", href: "admin-statistics.html" },
  { label: "Vendor Applications", href: "admin-applications.html" },
];

// Creates a row of links with a small label in front.
function createLinkRow(rowLabel, links) {
  const linkRow = createElementWithText("div", "nav-row");
  linkRow.appendChild(createElementWithText("span", "nav-row-label", rowLabel));
  for (const link of links) {
    const linkElement = createElementWithText("a", "nav-link", link.label);
    linkElement.href = link.href;
    linkRow.appendChild(linkElement);
  }
  return linkRow;
}

// Creates the "Acting as" dropdown that switches the demo user and reloads the page.
function createUserSwitcher() {
  const switcherLabel = createElementWithText("label", "nav-row-label", "Acting as ");
  const userSelect = document.createElement("select");
  userSelect.className = "nav-select";
  const currentUserId = getCurrentUserId();
  const knownUserIds = DEMO_USERS.map((demoUser) => demoUser.userId);
  const options = DEMO_USERS.slice();
  if (!knownUserIds.includes(currentUserId)) {
    options.push({ label: "Signed-up user", userId: currentUserId });
  }
  for (const demoUser of options) {
    const option = createElementWithText("option", "", demoUser.label);
    option.value = demoUser.userId;
    option.selected = demoUser.userId === currentUserId;
    userSelect.appendChild(option);
  }
  userSelect.addEventListener("change", () => {
    setCurrentUserId(userSelect.value);
    window.location.reload();
  });
  switcherLabel.appendChild(userSelect);
  return switcherLabel;
}

// Fills the navigation container on the page.
function renderSiteNavigation() {
  const navigationContainer = document.getElementById("siteNavigation");
  if (!navigationContainer) {
    return;
  }
  navigationContainer.replaceChildren(
    createLinkRow("Shop", CUSTOMER_LINKS),
    createLinkRow("Vendor", VENDOR_LINKS),
    createLinkRow("Admin", ADMIN_LINKS),
    createUserSwitcher()
  );
}

renderSiteNavigation();
