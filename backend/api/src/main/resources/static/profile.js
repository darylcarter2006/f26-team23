// Profile page: create a profile, verify the .edu email, and view or edit the profile of the current user.

const profilePanel = document.getElementById("profilePanel");
const profileErrorBanner = document.getElementById("profileErrorBanner");
const profileSuccessBanner = document.getElementById("profileSuccessBanner");
const signUpForm = document.getElementById("signUpForm");
const signUpPanel = document.getElementById("signUpPanel");
const showSignUpButton = document.getElementById("showSignUpButton");

// Shows a success message and hides any error.
function showProfileSuccess(message) {
  hideBanner(profileErrorBanner);
  showBannerMessage(profileSuccessBanner, message);
}

// Shows an error message and hides any success message.
function showProfileError(message) {
  hideBanner(profileSuccessBanner);
  showBannerMessage(profileErrorBanner, message);
}

// Creates a labelled text input or textarea pre-filled with a value.
function createLabelledField(labelText, fieldElement, value) {
  fieldElement.value = value || "";
  const wrapper = createElementWithText("div", "");
  wrapper.append(createElementWithText("label", "", labelText), fieldElement);
  return wrapper;
}

// Saves the edited display name and bio, keeping the same email.
async function saveProfileChanges(user, displayNameInput, bioInput) {
  try {
    await sendApiRequest("/api/users/" + user.id,
      buildJsonRequestOptions("PUT", { email: user.email, displayName: displayNameInput.value.trim(), bio: bioInput.value.trim() }));
    showProfileSuccess("Profile saved.");
    loadProfile();
  } catch (saveError) {
    showProfileError(saveError.message);
  }
}

// Verifies the user's .edu email so they can buy and sell.
async function verifyEduEmail(user) {
  try {
    await sendApiRequest("/api/users/" + user.id + "/verify-edu", buildJsonRequestOptions("POST"));
    showProfileSuccess(".edu email verified.");
    loadProfile();
  } catch (verifyError) {
    showProfileError(verifyError.message);
  }
}

// Shows the current user's details with an edit form.
function renderProfile(user) {
  const displayNameInput = document.createElement("input");
  const bioInput = document.createElement("textarea");
  bioInput.rows = 3;
  const editForm = createElementWithText("div", "listing-form");
  editForm.append(
    createLabelledField("Display name", displayNameInput, user.displayName),
    createLabelledField("Bio", bioInput, user.bio),
    createActionButton("Save changes", "btn btn-primary", () => saveProfileChanges(user, displayNameInput, bioInput))
  );
  profilePanel.replaceChildren(
    createElementWithText("h1", "", "My profile"),
    createElementWithText("p", "detail-row", "Email: " + user.email),
    createElementWithText("p", "detail-row", "Role: " + user.role + " · Status: " + user.status),
    createElementWithText("p", "detail-row", user.eduVerifiedAt ? ".edu email verified" : ".edu email NOT verified yet")
  );
  if (!user.eduVerifiedAt) {
    profilePanel.appendChild(createActionButton("Verify .edu email", "btn btn-ghost", () => verifyEduEmail(user)));
  }
  profilePanel.appendChild(editForm);
}

// Loads the profile of the user the pages are acting as.
async function loadProfile() {
  try {
    renderProfile(await sendApiRequest("/api/users/" + getCurrentUserId()));
  } catch (loadError) {
    profilePanel.replaceChildren(createElementWithText("p", "error-banner", loadError.message));
  }
}

// Creates a new profile from the sign-up form and switches to it.
async function submitSignUp(submitEvent) {
  submitEvent.preventDefault();
  try {
    const newUser = await sendApiRequest("/api/users", buildJsonRequestOptions("POST", {
      email: document.getElementById("signUpEmailInput").value.trim(),
      displayName: document.getElementById("signUpNameInput").value.trim(),
      bio: document.getElementById("signUpBioInput").value.trim(),
    }));
    setCurrentUserId(newUser.id);
    signUpForm.reset();
    hideSignUpPanel();
    showProfileSuccess("Profile created. Verify the .edu email below, then you can buy and sell.");
    loadProfile();
    renderSiteNavigation();
  } catch (signUpError) {
    showProfileError(signUpError.message);
  }
}

// Shows the create-profile form and hides the button that opens it.
function showSignUpPanel() {
  signUpPanel.classList.remove("hidden");
  showSignUpButton.classList.add("hidden");
}

// Hides the create-profile form again and shows the button that opens it.
function hideSignUpPanel() {
  signUpPanel.classList.add("hidden");
  showSignUpButton.classList.remove("hidden");
}

showSignUpButton.addEventListener("click", showSignUpPanel);
signUpForm.addEventListener("submit", submitSignUp);
loadProfile();
