// Demo identities for the customer and admin pages. Real login is not built yet, so pages act as these users.
// (The vendor pages use their own demo-identity.js; this file is separate on purpose.)

// The admin user (the email listed in ADMIN_EMAILS). Sent as the X-Admin-Id header on admin actions.
const ADMIN_USER_ID = "827ad0b6-ae12-4a9a-b0f3-43ac40664e4b";

// The demo customer who sells listings (demo.customer@uncg.edu). Used when no user has been chosen yet.
const DEMO_CUSTOMER_USER_ID = "dd4ef416-7758-40ad-a106-d2a3fb4d9cc3";

// Users the "Acting as" menu can switch between.
const DEMO_USERS = [
  { label: "Demo Customer (seller)", userId: DEMO_CUSTOMER_USER_ID },
  { label: "Demo Buyer", userId: "18794f22-5c43-4755-97f0-8fd18450426e" },
  { label: "Demo Vendor (Spartan Tech Exchange)", userId: "c403bef8-98db-4ba7-b9b8-17c2b7addb7d" },
  { label: "Demo Applicant (no vendor yet)", userId: "48b05557-d9df-4f1c-8867-00581216568c" },
];

const CURRENT_USER_STORAGE_KEY = "currentUserId";

// Returns the id of the user the pages are acting as, defaulting to the demo customer.
function getCurrentUserId() {
  try {
    return localStorage.getItem(CURRENT_USER_STORAGE_KEY) || DEMO_CUSTOMER_USER_ID;
  } catch (storageError) {
    return DEMO_CUSTOMER_USER_ID;
  }
}

// Remembers which user the pages should act as.
function setCurrentUserId(userId) {
  try {
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, userId);
  } catch (storageError) {
    // Storage can be blocked; the page then keeps acting as the demo customer.
  }
}
