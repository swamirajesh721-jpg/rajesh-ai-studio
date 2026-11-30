
// ==================================
// RAJESH AI STUDIO
// SUPABASE DATABASE CONNECTION
// ==================================

// STEP 1: Add your Supabase details here

const SUPABASE_URL = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxyYmNia2phdHl0bWphc3R0cGJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNDgyNDMsImV4cCI6MjExMTYyNDI0M30.Kz7ii0xxhp2yF6SX3axn7F8oXvFM9CL6BHmpbvJXKmE";

const SUPABASE_KEY = "sb_publishable_Iiy9MTFlrr4rBFBwtHWDvw_xSH1ULkB";

// STEP 2: Connect to Supabase

const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// STEP 3: Get HTML elements

const authBox = document.getElementById("authBox");
const dashboard = document.getElementById("dashboard");

const authForm = document.getElementById("authForm");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameGroup = document.getElementById("nameGroup");
const displayName = document.getElementById("displayName");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");
const statusMessage = document.getElementById("statusMessage");

const logoutBtn = document.getElementById("logoutBtn");

// STEP 4: Set default mode

let mode = "login";

function setMode(newMode) {

  mode = newMode;

  const isSignup = mode === "signup";

  nameGroup.classList.toggle("hidden", !isSignup);

  displayName.required = isSignup;

  loginTab.classList.toggle("active", !isSignup);
  signupTab.classList.toggle("active", isSignup);

  formTitle.textContent = isSignup
    ? "Create Account"
    : "Welcome Back";

  formSubtitle.textContent = isSignup
    ? "Join Rajesh AI Studio."
    : "Sign in to your creative workspace.";

  submitBtn.textContent = isSignup
    ? "Create Account"
    : "Login";

  statusMessage.textContent = "";
}

loginTab.addEventListener("click", () => {
  setMode("login");
});

signupTab.addEventListener("click", () => {
  setMode("signup");
});

// STEP 5: Show messages

function showMessage(message) {
  statusMessage.textContent = message;
}

// STEP 6: Display user dashboard

async function showDashboard(user) {

  const fallbackName = user.email
    ? user.email.split("@")[0]
    : "Creator";

  const name =
    user.user_metadata?.display_name || fallbackName;

  // Save or update this user's own profile
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        display_name: name
      },
      {
        onConflict: "id"
      }
    )
    .select("display_name")
    .single();

  if (error) {
    console.error("Profile error:", error.message);
    showMessage("Login worked, but profile loading failed. Check database policies.");
    return;
  }

  authBox.classList.add("hidden");
  dashboard.classList.remove("hidden");

  document.getElementById("userName").textContent =
    data.display_name || "Creator";

  document.getElementById("profileName").textContent =
    data.display_name || "Creator";

  document.getElementById("userEmail").textContent =
    user.email || "Not available";

  document.getElementById("userId").textContent =
    user.id;

  document.getElementById("navStatus").textContent =
    "Signed In";
}

// STEP 7: Handle signup and login

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  submitBtn.disabled = true;
  showMessage("Please wait...");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {

    if (mode === "signup") {

      const name = displayName.value.trim();

      if (!name) {
        showMessage("Please enter your display name.");
        return;
      }

      const { data, error } =
        await supabase.auth.signUp({

          email: email,
          password: password,

          options: {
            data: {
              display_name: name
            }
          }

        });

      if (error) throw error;

      if (data.session && data.user) {

        await showDashboard(data.user);

      } else {

        showMessage(
          "Registration received! Check your email to confirm your account. Then return here and log in."
        );

      }

    } else {

      const { data, error } =
        await supabase.auth.signInWithPassword({

          email: email,
          password: password

        });

      if (error) throw error;

      await showDashboard(data.user);

    }

  } catch (error) {

    showMessage("Error: " + error.message);

  } finally {

    submitBtn.disabled = false;

  }

});

// STEP 8: Logout

logoutBtn.addEventListener("click", async () => {

  logoutBtn.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {

    showMessage("Logout error: " + error.message);

  } else {

    dashboard.classList.add("hidden");
    authBox.classList.remove("hidden");

    document.getElementById("navStatus").textContent =
      "Guest Mode";

    authForm.reset();
    setMode("login");

  }

  logoutBtn.disabled = false;

});

// STEP 9: Restore existing login session

async function checkSession() {

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    showMessage("Could not check your session.");
    return;
  }

  if (data.session) {

    await showDashboard(data.session.user);

  }

}

checkSession();
