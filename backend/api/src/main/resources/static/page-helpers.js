// Small helpers shared by the customer and admin pages.

// Creates an element with optional class name and text (text is set safely with textContent).
function createElementWithText(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined && text !== null) {
    element.textContent = text;
  }
  return element;
}

// Creates a button that runs the given function when clicked.
function createActionButton(label, className, onClick) {
  const button = createElementWithText("button", className, label);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// Shows a message in a banner element and makes the banner visible.
function showBannerMessage(bannerElement, message) {
  bannerElement.textContent = message;
  bannerElement.classList.remove("hidden");
}

// Hides a banner element.
function hideBanner(bannerElement) {
  bannerElement.classList.add("hidden");
}

// Builds fetch options for a JSON request, with optional extra headers.
function buildJsonRequestOptions(method, bodyObject, extraHeaders) {
  const requestOptions = { method: method, headers: Object.assign({ "Content-Type": "application/json" }, extraHeaders) };
  if (bodyObject !== undefined) {
    requestOptions.body = JSON.stringify(bodyObject);
  }
  return requestOptions;
}

// Builds fetch options for an admin request (adds the X-Admin-Id header).
function buildAdminRequestOptions(method, bodyObject) {
  return buildJsonRequestOptions(method, bodyObject, { "X-Admin-Id": ADMIN_USER_ID });
}

// Formats an ISO timestamp as a readable local date and time.
function formatTimestamp(isoTimestamp) {
  return isoTimestamp ? new Date(isoTimestamp).toLocaleString() : "";
}

// Reads one query-string value from the page address, or null when it is missing.
function readQueryParameter(parameterName) {
  return new URLSearchParams(window.location.search).get(parameterName);
}

// Removes every child from an element.
function clearElement(element) {
  element.replaceChildren();
}
