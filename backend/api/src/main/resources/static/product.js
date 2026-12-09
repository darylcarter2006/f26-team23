// Product detail page: shows one vendor product with its reviews and lets a buyer send a Request to Buy.

const productDetailPanel = document.getElementById("productDetailPanel");
const productReviewsPanel = document.getElementById("productReviewsPanel");
const productErrorBanner = document.getElementById("productErrorBanner");
const productSuccessBanner = document.getElementById("productSuccessBanner");

// Creates a detail line such as "Price: $65".
function createProductDetailRow(label, value) {
  return createElementWithText("p", "detail-row", label + ": " + value);
}

// Shows the "Product not found" message with a link back to the home page.
function renderProductNotFound() {
  const homeLink = createElementWithText("a", "", "Back to home");
  homeLink.href = "index.html";
  productDetailPanel.replaceChildren(createElementWithText("p", "error-banner", "Product not found."), homeLink);
  productReviewsPanel.classList.add("hidden");
}

// Sends the Request to Buy for the chosen quantity and shows the result.
async function sendRequestToBuy(productId, quantityInput) {
  hideBanner(productErrorBanner);
  hideBanner(productSuccessBanner);
  try {
    const requestBody = { buyerId: getCurrentUserId(), quantity: Number(quantityInput.value) };
    await sendApiRequest("/api/products/" + encodeURIComponent(productId) + "/buy-requests",
      buildJsonRequestOptions("POST", requestBody));
    showBannerMessage(productSuccessBanner, "Request sent. The vendor has to accept it; follow it on My Transactions.");
    loadProduct();
  } catch (requestError) {
    showBannerMessage(productErrorBanner, requestError.message);
  }
}

// Creates the quantity box and Request to Buy button.
function createBuyControls(product) {
  const quantityInput = document.createElement("input");
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.step = "1";
  quantityInput.value = "1";
  const buyButton = createActionButton("Request to Buy", "btn btn-primary", () => sendRequestToBuy(product.id, quantityInput));
  const controls = createElementWithText("div", "inline-form");
  controls.append(createElementWithText("label", "", "Quantity"), quantityInput, buyButton);
  return controls;
}

// Shows the product details and, when it is active and in stock, the buy controls.
function renderProductDetails(product) {
  productDetailPanel.replaceChildren(createElementWithText("h1", "", product.title));
  if (product.photoUrls.length > 0) {
    const productPhoto = createElementWithText("img", "detail-photo");
    productPhoto.src = product.photoUrls[0];
    productPhoto.alt = product.title;
    productDetailPanel.appendChild(productPhoto);
  }
  productDetailPanel.append(
    createProductDetailRow("Description", product.description || "No description"),
    createProductDetailRow("Price", "$" + product.price),
    createProductDetailRow("In stock", product.stockCount),
    createProductDetailRow("Category", product.categoryName || "Uncategorized"),
    createProductDetailRow("Vendor", product.vendorName),
    createProductDetailRow("Status", product.status)
  );
  if (product.status === "ACTIVE" && product.stockCount > 0) {
    productDetailPanel.appendChild(createBuyControls(product));
  }
}

// Creates one review line with rating, comment, reviewer and any vendor reply.
function createReviewItem(review) {
  const reviewItem = createElementWithText("div", "review-item");
  reviewItem.appendChild(createElementWithText("strong", "", review.rating + "/5 by " + review.reviewerName));
  reviewItem.appendChild(createElementWithText("p", "", review.comment || "(no comment)"));
  if (review.reply) {
    reviewItem.appendChild(createElementWithText("p", "muted-text", "Vendor reply: " + review.reply.body));
  }
  return reviewItem;
}

// Shows the product's reviews, or a message when there are none.
function renderReviews(reviews) {
  productReviewsPanel.replaceChildren(createElementWithText("h2", "", "Reviews (" + reviews.length + ")"));
  if (reviews.length === 0) {
    productReviewsPanel.appendChild(createElementWithText("p", "muted-text", "No reviews yet."));
  }
  reviews.forEach((review) => productReviewsPanel.appendChild(createReviewItem(review)));
}

// Loads the product and its reviews, showing the not-found message on any failure.
async function loadProduct() {
  const productId = readQueryParameter("id");
  if (!productId) {
    renderProductNotFound();
    return;
  }
  try {
    const encodedId = encodeURIComponent(productId);
    renderProductDetails(await sendApiRequest("/api/products/" + encodedId));
    renderReviews(await sendApiRequest("/api/products/" + encodedId + "/reviews"));
  } catch (loadError) {
    renderProductNotFound();
  }
}

loadProduct();
