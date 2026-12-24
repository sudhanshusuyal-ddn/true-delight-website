
const SUPABASE_URL = "https://ffsfklbqfxzxgopwznsh.supabase.co";
const SUPABASE_KEY = "sb_publishable_N7SExhwa_-h5IS_NxGwmbg_qcviVFXM";


const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const authForm = document.getElementById("auth-form");
const loginTab = document.getElementById("login-tab");
const signupTab = document.getElementById("signup-tab");
const nameField = document.getElementById("name-field");
const fullName = document.getElementById("full-name");
const submitBtn = document.getElementById("submit-btn");
const message = document.getElementById("message");
const authSection = document.getElementById("auth-section");
const accountSection = document.getElementById("account-section");
const welcomeMessage = document.getElementById("welcome-message");
const forgotPassword = document.getElementById("forgot-password");

let mode = "login";

function showMessage(text, error = false) {
  message.textContent = text;
  message.style.color = error ? "#b42318" : "#287a43";
}

function setMode(newMode) {
  mode = newMode;

  loginTab.classList.toggle("active", mode === "login");
  signupTab.classList.toggle("active", mode === "signup");

  nameField.hidden = mode !== "signup";
  fullName.required = mode === "signup";

  submitBtn.textContent =
    mode === "login" ? "Login" : "Sign Up";

  forgotPassword.hidden = mode !== "login";

  showMessage("");
}

loginTab.addEventListener("click", () => {
  setMode("login");
});

signupTab.addEventListener("click", () => {
  setMode("signup");
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  submitBtn.disabled = true;
  showMessage("Please wait...");

  try {
    if (mode === "signup") {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.value.trim()
          },
          emailRedirectTo: "https://truedelight.co.in/account.html"
        }
      });

      if (error) throw error;

      if (data.session) {
        showAccount(data.user);
      } else {
        showMessage("Account created! Please verify your email.");
      }

    } else {
      const { data, error } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      showAccount(data.user);
    }

  } catch (error) {
    showMessage(error.message, true);
  } finally {
    submitBtn.disabled = false;
  }
});

forgotPassword.addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();

  if (!email) {
    showMessage("Enter your email first.", true);
    return;
  }

  try {
    const { error } =
      await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: "https://truedelight.co.in/account.html"
      });

    if (error) throw error;

    showMessage("Password reset email sent!");
  } catch (error) {
    showMessage(error.message, true);
  }
});

function showAccount(user) {
  authSection.hidden = true;
  accountSection.hidden = false;

  welcomeMessage.textContent =
    `Welcome, ${user.user_metadata?.full_name || user.email}!`;
}

document.getElementById("logout-btn").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showMessage(error.message, true);
    return;
  }

  accountSection.hidden = true;
  authSection.hidden = false;

  authForm.reset();
  setMode("login");
});

async function checkSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    showMessage(error.message, true);
    return;
  }

  if (data.session) {
    showAccount(data.session.user);
  }
}

checkSession();

