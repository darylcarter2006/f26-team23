// Demo identities for the vendor pages. Real login is not built yet, so the pages act as these users.

// The demo admin user in this database (admin@example.edu). Used as the X-Admin-Id header on admin actions.
const DEMO_ADMIN_USER_ID = "827ad0b6-ae12-4a9a-b0f3-43ac40664e4b";

// The verified customer who applies to become a vendor (vendor1@example.edu).
// Open vendor-apply.html?userId=<id> to apply as a different verified user.
const DEFAULT_APPLICANT_USER_ID = "48b05557-d9df-4f1c-8867-00581216568c";

// Returns the applicant's user id from the ?userId= query parameter, or the default demo applicant.
function getApplicantUserId() {
  const queryUserId = new URLSearchParams(window.location.search).get("userId");
  return queryUserId ? queryUserId.trim() : DEFAULT_APPLICANT_USER_ID;
}
