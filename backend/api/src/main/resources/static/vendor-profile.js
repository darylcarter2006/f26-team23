// Vendor profile page (US-21): shows the acting user's vendor profile and lets them edit it.
// Uses the "Acting as" user from the shared navigation as the logged-in user.

const errorBanner = document.getElementById("errorBanner");
const successBanner = document.getElementById("successBanner");
const notVendorPanel = document.getElementById("notVendorPanel");
const vendorProfileContent = document.getElementById("vendorProfileContent");
const vendorHeroCover = document.getElementById("vendorHeroCover");
const vendorAvatar = document.getElementById("vendorAvatar");
const vendorName = document.getElementById("vendorName");
const vendorSince = document.getElementById("vendorSince");
const vendorDescription = document.getElementById("vendorDescription");
const productCountValue = document.getElementById("productCountValue");
const averageRatingValue = document.getElementById("averageRatingValue");
const reviewCountValue = document.getElementById("reviewCountValue");
const vendorGallery = document.getElementById("vendorGallery");
const vendorProfileForm = document.getElementById("vendorProfileForm");
const businessNameInput = document.getElementById("businessNameInput");
const businessDescriptionInput = document.getElementById("businessDescriptionInput");
const photoUrlsInput = document.getElementById("photoUrlsInput");
const saveProfileButton = document.getElementById("saveProfileButton");
const reviewsList = document.getElementById("reviewsList");

// The vendor owned by the acting user, once loaded.
let currentVendor = null;

// Turns a rating like 4 into "★★★★☆".
function formatStars(rating) {
  const fullStars = Math.round(rating);
  return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
}

// Fills the header card and photo gallery from a vendor.
function renderVendorHeader(vendor) {
  vendorName.textContent = vendor.businessName;
  vendorAvatar.textContent = vendor.businessName.trim().charAt(0).toUpperCase();
  vendorSince.textContent = "Vendor since " + new Date(vendor.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  vendorDescription.textContent = vendor.businessDescription || "No description yet. Add one below so customers can learn about your business.";

  const coverPhoto = vendor.photos.length > 0 ? vendor.photos[0] : null;
  vendorHeroCover.style.backgroundImage = coverPhoto ? "url(" + JSON.stringify(coverPhoto) + ")" : "";
  vendorHeroCover.classList.toggle("has-photo", coverPhoto !== null);

  if (vendor.photos.length === 0) {
    vendorGallery.replaceChildren(createElementWithText("p", "muted-text", "No photos yet. Add photo links in the form below."));
  } else {
    vendorGallery.replaceChildren(...vendor.photos.map((photoUrl) => {
      const photo = document.createElement("img");
      photo.src = photoUrl;
      photo.alt = vendor.businessName + " photo";
      photo.loading = "lazy";
      return photo;
    }));
  }
}

// Puts the vendor's current values into the edit form.
function fillEditForm(vendor) {
  businessNameInput.value = vendor.businessName;
  businessDescriptionInput.value = vendor.businessDescription || "";
  photoUrlsInput.value = vendor.photos.join("\n");
}

// Shows the review count, average rating and the latest reviews.
function renderReviews(reviews) {
  reviewCountValue.textContent = reviews.length;
  if (reviews.length === 0) {
    averageRatingValue.textContent = "-";
    reviewsList.replaceChildren(createElementWithText("p", "muted-text", "No reviews yet. Reviews appear after customers complete a purchase."));
    return;
  }
  const averageRating = reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;
  averageRatingValue.replaceChildren(averageRating.toFixed(1) + " ", createElementWithText("span", "review-stars", "★"));

  const newestFirst = reviews.slice().sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
  reviewsList.replaceChildren(...newestFirst.slice(0, 5).map((review) => {
    const reviewItem = createElementWithText("div", "review-item");
    const reviewTop = createElementWithText("div", "review-top");
    reviewTop.append(
      createElementWithText("span", "review-stars", formatStars(review.rating)),
      createElementWithText("span", "muted-text", (review.reviewerName || "Customer") + " · " + new Date(review.createdAt).toLocaleDateString())
    );
    reviewItem.appendChild(reviewTop);
    if (review.comment) {
      reviewItem.appendChild(createElementWithText("p", "review-comment", review.comment));
    }
    return reviewItem;
  }));
}

// Loads the counts and reviews shown under the header. A failure here only blanks those parts.
async function loadVendorStats(vendor) {
  try {
    const [products, reviews] = await Promise.all([
      sendApiRequest("/api/products?vendorId=" + encodeURIComponent(vendor.id)),
      sendApiRequest("/api/vendors/" + encodeURIComponent(vendor.id) + "/reviews"),
    ]);
    productCountValue.textContent = products.length;
    renderReviews(reviews);
  } catch (statsError) {
    showBannerMessage(errorBanner, statsError.message);
  }
}

// Reads the photo links from the form: one per line, blank lines ignored.
function readPhotoUrls() {
  return photoUrlsInput.value.split("\n").map((line) => line.trim()).filter((line) => line !== "");
}

// Returns a message describing what is wrong with the form, or null when it is valid.
function findFormProblem() {
  if (businessNameInput.value.trim() === "") {
    return "Please enter your business name.";
  }
  const badLink = readPhotoUrls().find((photoUrl) => !/^https?:\/\//i.test(photoUrl));
  if (badLink) {
    return "Photo links must start with http:// or https:// (check \"" + badLink + "\").";
  }
  return null;
}

// Saves the profile, then redraws the header with the saved values.
async function saveVendorProfile(submitEvent) {
  submitEvent.preventDefault();
  hideBanner(successBanner);
  const formProblem = findFormProblem();
  if (formProblem) {
    showBannerMessage(errorBanner, formProblem);
    return;
  }
  hideBanner(errorBanner);
  saveProfileButton.disabled = true;
  try {
    currentVendor = await sendApiRequest("/api/vendors/" + encodeURIComponent(currentVendor.id), buildJsonRequestOptions("PUT", {
      actorId: getCurrentUserId(),
      businessName: businessNameInput.value.trim(),
      businessDescription: businessDescriptionInput.value.trim(),
      photos: readPhotoUrls(),
    }));
    renderVendorHeader(currentVendor);
    fillEditForm(currentVendor);
    showBannerMessage(successBanner, "Profile saved. Customers now see these changes.");
  } catch (saveError) {
    showBannerMessage(errorBanner, saveError.message);
  } finally {
    saveProfileButton.disabled = false;
  }
}

// Finds the vendor the acting user owns and shows it, or the "not a vendor yet" message.
async function startPage() {
  try {
    const vendors = await sendApiRequest("/api/vendors");
    currentVendor = vendors.find((vendor) => vendor.userId === getCurrentUserId()) || null;
  } catch (loadError) {
    showBannerMessage(errorBanner, loadError.message);
    return;
  }
  if (!currentVendor) {
    notVendorPanel.classList.remove("hidden");
    return;
  }
  vendorProfileContent.classList.remove("hidden");
  renderVendorHeader(currentVendor);
  fillEditForm(currentVendor);
  await loadVendorStats(currentVendor);
}

vendorProfileForm.addEventListener("submit", saveVendorProfile);
startPage();
