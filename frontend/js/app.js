import { checkHealth, hasAccessToken } from "./api.js";
import { login, logout } from "./auth.js";

const statusText = document.querySelector("#connection-status");
const indicator = document.querySelector("#connection-indicator");
const errorMessage = document.querySelector("#error-message");
const retryButton = document.querySelector("#retry-health");
const loginForm = document.querySelector("#login-form");
const loginSubmit= document.querySelector("#login-submit")
const emailInput = document.querySelector("#login-email");
const passwordInput = document.querySelector("#login-password");
const loginError = document.querySelector("#login-error")
const loginSection = document.querySelector("#login-section")
const dashboardSection = document.querySelector("#dashboard-section")
const welcomeMessage = document.querySelector("#welcome-message")
const logoutButton = document.querySelector("#logout-button")

loginForm.addEventListener("submit", async(event)=> {
  event.preventDefault();
  loginError.hidden = true;
  loginSubmit.disabled = true;
  loginSubmit.textContent = "Loggin in...";
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  try {
    const user = await login({
      email: email,
      password: password
  });
  console.log("Token Stored",hasAccessToken())
  welcomeMessage.textContent = `Welocme, ${user.display_name}!`;
  loginSection.hidden = true;
  dashboardSection.hidden = false;
  console.log("Authenticted user:", user);
  console.log("Display name:", user.display_name);
  console.log("Email:", user.email);
  } catch (error){
    loginError.textContent = error.message;
    loginError.hidden = false;
  } finally{
    loginSubmit.disabled = false;
    loginSubmit.textContent = "Login";
  }
});

logoutButton.addEventListener("click", () => {
  logout();
  loginSection.hidden = false;
  dashboardSection.hidden = true;
})
console.log("Token Stored",hasAccessToken())

async function verifyConnection() {
  retryButton.disabled = true;
  errorMessage.hidden = true;
  statusText.textContent = "Checking API connection…";
  indicator.classList.remove("is-online", "is-offline");

  try {
    const result = await checkHealth();
    statusText.textContent = `API is reachable (${result?.status ?? "healthy"}).`;
    indicator.classList.add("is-online");
  } catch (error) {
    statusText.textContent = "API connection unavailable.";
    indicator.classList.add("is-offline");
    errorMessage.textContent = error.message;
    errorMessage.hidden = false;
  } finally {
    retryButton.disabled = false;
  }
}

retryButton.addEventListener("click", verifyConnection);
verifyConnection();
