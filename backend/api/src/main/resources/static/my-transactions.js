// My Transactions page: buy requests, meetup choice, confirming a sale, reviews, reports and messages.

const transactionsErrorBanner = document.getElementById("transactionsErrorBanner");
const transactionsSuccessBanner = document.getElementById("transactionsSuccessBanner");
const vendorRequestsContainer = document.getElementById("vendorRequestsContainer");
const myBuyRequestsContainer = document.getElementById("myBuyRequestsContainer");
const transactionsContainer = document.getElementById("transactionsContainer");

const OTHER_MEETUP_VALUE = "other";
let availableMeetupLocations = [];

// Shows a success message and hides any error.
function showTransactionsSuccess(message) {
  hideBanner(transactionsErrorBanner);
  showBannerMessage(transactionsSuccessBanner, message);
}

// Shows an error message and hides any success message.
function showTransactionsError(message) {
  hideBanner(transactionsSuccessBanner);
  showBannerMessage(transactionsErrorBanner, message);
}

// Runs an API action, shows its success message, reloads the page data, or shows the server's error.
async function runActionAndReload(apiAction, successMessage) {
  try {
    await apiAction();
    showTransactionsSuccess(successMessage);
    loadEverything();
  } catch (actionError) {
    showTransactionsError(actionError.message);
  }
}

// ---------------------------------------------------------------- buy requests (US-4)

// Accepts or rejects a buy request as the current user (a member of the vendor).
function decideBuyRequest(buyRequest, decision) {
  runActionAndReload(
    () => sendApiRequest("/api/buy-requests/" + buyRequest.id + "/" + decision,
      buildJsonRequestOptions("PUT", { actorId: getCurrentUserId() })),
    "Request " + decision + "ed."
  );
}

// Creates one line describing a buy request, with Accept and Reject when it is pending and the user is the vendor.
function createBuyRequestLine(buyRequest, showDecisionButtons) {
  const line = createElementWithText("div", "card-box");
  line.appendChild(createElementWithText("strong", "", buyRequest.productTitle + " × " + buyRequest.quantity));
  line.appendChild(createElementWithText("span", "status-badge", buyRequest.status));
  line.appendChild(createElementWithText("p", "muted-text", "Requested " + formatTimestamp(buyRequest.requestedAt)));
  if (showDecisionButtons && buyRequest.status === "PENDING") {
    const buttons = createElementWithText("div", "row-actions");
    buttons.append(
      createActionButton("Accept", "small-button", () => decideBuyRequest(buyRequest, "accept")),
      createActionButton("Reject", "small-button danger", () => decideBuyRequest(buyRequest, "reject"))
    );
    line.appendChild(buttons);
  }
  return line;
}

// Shows a list of buy requests, or an empty message.
function renderBuyRequests(container, buyRequests, showDecisionButtons, emptyMessage) {
  container.replaceChildren(...(buyRequests.length === 0
    ? [createElementWithText("p", "muted-text", emptyMessage)]
    : buyRequests.map((buyRequest) => createBuyRequestLine(buyRequest, showDecisionButtons))));
}

// Loads requests other people sent to the current user's vendor, when the user owns a vendor.
async function loadVendorRequests() {
  const vendors = await sendApiRequest("/api/vendors");
  const ownVendor = vendors.find((vendor) => vendor.userId === getCurrentUserId());
  if (!ownVendor) {
    renderBuyRequests(vendorRequestsContainer, [], false, "You are not a vendor, so you have no incoming requests.");
    return;
  }
  const requests = await sendApiRequest("/api/vendors/" + ownVendor.id + "/buy-requests?actorId=" + getCurrentUserId());
  renderBuyRequests(vendorRequestsContainer, requests, true, "No requests yet.");
}

// Loads the requests the current user sent as a buyer.
async function loadMyBuyRequests() {
  const requests = await sendApiRequest("/api/users/" + getCurrentUserId() + "/buy-requests");
  renderBuyRequests(myBuyRequestsContainer, requests, false, "You have not requested to buy any product.");
}

// ---------------------------------------------------------------- transactions

// Looks up the title of the product or listing a transaction is about.
async function fetchTransactionItemTitle(transaction) {
  try {
    if (transaction.productId) {
      return (await sendApiRequest("/api/products/" + transaction.productId)).title;
    }
    return (await sendApiRequest("/api/listings/" + transaction.listingId)).title;
  } catch (lookupError) {
    return "(item no longer available)";
  }
}

// Describes the meetup that was chosen for a transaction.
function describeMeetup(transaction) {
  if (transaction.meetupLocationId) {
    const location = availableMeetupLocations.find((meetup) => meetup.id === transaction.meetupLocationId);
    return location ? location.name : "Chosen location";
  }
  return transaction.liabilityAcknowledgedAt ? "Other (liability acknowledged)" : "Not chosen yet";
}

// Describes who has confirmed what, as ticks.
function describeConfirmations(transaction) {
  const tick = (timestamp) => (timestamp ? "✓" : "–");
  return "Meetup confirmed: buyer " + tick(transaction.buyerIntentConfirmedAt) + " seller " + tick(transaction.sellerIntentConfirmedAt)
    + " · Sale confirmed: buyer " + tick(transaction.buyerSaleConfirmedAt) + " seller " + tick(transaction.sellerSaleConfirmedAt);
}

// Posts a transaction step (confirm-intent, confirm-sale or cancel) as the current user.
function postTransactionStep(transaction, step, successMessage) {
  runActionAndReload(
    () => sendApiRequest("/api/transactions/" + transaction.id + "/" + step,
      buildJsonRequestOptions("POST", { actorId: getCurrentUserId() })),
    successMessage
  );
}

// Creates the meetup picker (US-8): a location dropdown, an "Other" option with a liability checkbox, and Save.
function createMeetupForm(transaction) {
  const locationSelect = document.createElement("select");
  availableMeetupLocations.filter((meetup) => meetup.active).forEach((meetup) => {
    const option = createElementWithText("option", "", meetup.name);
    option.value = meetup.id;
    locationSelect.appendChild(option);
  });
  const otherOption = createElementWithText("option", "", "Other (my own spot)");
  otherOption.value = OTHER_MEETUP_VALUE;
  locationSelect.appendChild(otherOption);
  const liabilityCheckbox = document.createElement("input");
  liabilityCheckbox.type = "checkbox";
  const liabilityLabel = createElementWithText("label", "muted-text", " I understand meeting at my own spot is at my own risk");
  liabilityLabel.prepend(liabilityCheckbox);
  const saveButton = createActionButton("Save meetup", "small-button", () => {
    const choseOther = locationSelect.value === OTHER_MEETUP_VALUE;
    runActionAndReload(
      () => sendApiRequest("/api/transactions/" + transaction.id + "/meetup", buildJsonRequestOptions("POST", {
        actorId: getCurrentUserId(),
        meetupLocationId: choseOther ? null : locationSelect.value,
        liabilityAcknowledged: liabilityCheckbox.checked,
      })),
      "Meetup saved."
    );
  });
  const form = createElementWithText("div", "inline-form");
  form.append(locationSelect, liabilityLabel, saveButton);
  return form;
}

// Creates the review form (US-7) for a completed vendor purchase.
function createReviewForm(transaction) {
  const ratingSelect = document.createElement("select");
  [5, 4, 3, 2, 1].forEach((rating) => {
    const option = createElementWithText("option", "", rating + " / 5");
    option.value = rating;
    ratingSelect.appendChild(option);
  });
  const commentInput = document.createElement("input");
  commentInput.placeholder = "Comment";
  const submitButton = createActionButton("Post review", "small-button", () => {
    runActionAndReload(
      () => sendApiRequest("/api/transactions/" + transaction.id + "/reviews", buildJsonRequestOptions("POST", {
        reviewerId: getCurrentUserId(), rating: Number(ratingSelect.value), comment: commentInput.value.trim(),
      })),
      "Review posted."
    );
  });
  const form = createElementWithText("div", "inline-form");
  form.append(createElementWithText("strong", "", "Review:"), ratingSelect, commentInput, submitButton);
  return form;
}

// Shows the buyer's existing review of a completed purchase, or the review form when there is none yet.
async function createReviewSection(transaction) {
  try {
    const productReviews = await sendApiRequest("/api/products/" + transaction.productId + "/reviews");
    const existingReview = productReviews.find((review) => review.transactionId === transaction.id);
    if (existingReview) {
      return createElementWithText("p", "detail-row", "Your review: " + existingReview.rating + "/5" + (existingReview.comment ? " - " + existingReview.comment : ""));
    }
  } catch (reviewLookupError) {
    // If the reviews cannot be loaded, fall back to the form; the server still refuses a second review.
  }
  return createReviewForm(transaction);
}

// Creates the report form (US-9) for a transaction.
function createReportForm(transaction) {
  const reasonInput = document.createElement("input");
  reasonInput.placeholder = "Why are you reporting this?";
  const submitButton = createActionButton("Report", "small-button danger", () => {
    runActionAndReload(
      () => sendApiRequest("/api/reports", buildJsonRequestOptions("POST", {
        reporterId: getCurrentUserId(), transactionId: transaction.id, reason: reasonInput.value.trim(),
      })),
      "Report sent to the admins."
    );
  });
  const form = createElementWithText("div", "inline-form");
  form.append(createElementWithText("strong", "", "Report:"), reasonInput, submitButton);
  return form;
}

// Loads the chat messages of a transaction into a container, with a box to send a new one.
async function loadMessages(transaction, messagesContainer) {
  const conversationPath = "/api/conversations/" + transaction.conversationId + "/messages";
  const messages = await sendApiRequest(conversationPath + "?userId=" + getCurrentUserId());
  const messageInput = document.createElement("input");
  messageInput.placeholder = "Write a message";
  const sendButton = createActionButton("Send", "small-button", async () => {
    try {
      await sendApiRequest(conversationPath, buildJsonRequestOptions("POST", { senderId: getCurrentUserId(), body: messageInput.value.trim() }));
      loadMessages(transaction, messagesContainer);
    } catch (sendError) {
      showTransactionsError(sendError.message);
    }
  });
  const sendForm = createElementWithText("div", "inline-form");
  sendForm.append(messageInput, sendButton);
  messagesContainer.replaceChildren(
    ...messages.map((message) => createElementWithText("div", "message-bubble", (message.senderId === getCurrentUserId() ? "Me: " : "Them: ") + message.body)),
    sendForm
  );
}

// Creates the Messages button that opens the chat area.
function createMessagesToggle(transaction, messagesContainer) {
  return createActionButton("Messages", "small-button", () => {
    loadMessages(transaction, messagesContainer).catch((messageError) => showTransactionsError(messageError.message));
  });
}

// Creates the card for one transaction with the actions that make sense for its state.
async function createTransactionCard(transaction) {
  const isBuyer = transaction.buyerId === getCurrentUserId();
  const card = createElementWithText("div", "card-box");
  card.appendChild(createElementWithText("h2", "", await fetchTransactionItemTitle(transaction)));
  card.appendChild(createElementWithText("span", "status-badge", transaction.status));
  card.appendChild(createElementWithText("p", "muted-text", "You are the " + (isBuyer ? "buyer" : "seller") + " · " + (transaction.productId ? "Vendor product" : "Customer listing")));
  card.appendChild(createElementWithText("p", "detail-row", "Meetup: " + describeMeetup(transaction)));
  card.appendChild(createElementWithText("p", "detail-row", describeConfirmations(transaction)));
  if (transaction.status === "ACTIVE") {
    card.appendChild(createMeetupForm(transaction));
    const buttons = createElementWithText("div", "row-actions");
    buttons.append(
      createActionButton("Confirm meetup", "small-button", () => postTransactionStep(transaction, "confirm-intent", "Meetup confirmed.")),
      createActionButton("Confirm sale", "small-button", () => postTransactionStep(transaction, "confirm-sale", "Sale confirmed.")),
      createActionButton("Cancel", "small-button danger", () => postTransactionStep(transaction, "cancel", "Transaction cancelled."))
    );
    card.appendChild(buttons);
  }
  if (transaction.status === "COMPLETED" && isBuyer && transaction.productId) {
    card.appendChild(await createReviewSection(transaction));
  }
  card.appendChild(createReportForm(transaction));
  const messagesContainer = createElementWithText("div", "");
  card.append(createMessagesToggle(transaction, messagesContainer), messagesContainer);
  return card;
}

// Loads the meetup locations and the current user's transactions.
async function loadTransactions() {
  availableMeetupLocations = await sendApiRequest("/api/meetup-locations");
  const transactions = await sendApiRequest("/api/users/" + getCurrentUserId() + "/transactions");
  if (transactions.length === 0) {
    transactionsContainer.replaceChildren(createElementWithText("p", "muted-text", "You have no transactions yet."));
    return;
  }
  transactionsContainer.replaceChildren(...(await Promise.all(transactions.map(createTransactionCard))));
}

// Loads all three sections, showing the server's error if any request fails.
async function loadEverything() {
  try {
    await loadVendorRequests();
    await loadMyBuyRequests();
    await loadTransactions();
  } catch (loadError) {
    showTransactionsError(loadError.message);
  }
}

loadEverything();
