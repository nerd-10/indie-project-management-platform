import { checkHealth } from "./api.js";
import { login, logout, register } from "./auth.js";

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
const loginSuccess = document.querySelector("#login-success");
const dashboardSection = document.querySelector("#dashboard-section")
const welcomeMessage = document.querySelector("#welcome-message")
const logoutButton = document.querySelector("#logout-button")
const registerSection = document.querySelector("#register-section");
const registerForm = document.querySelector("#register-form");
const registerName = document.querySelector("#register-name");
const registerEmail = document.querySelector("#register-email");
const registerPassword = document.querySelector("#register-password");
const registerError = document.querySelector("#register-error");
const registerSubmit = document.querySelector("#register-submit");
const showRegister = document.querySelector("#show-register");
const showLogin = document.querySelector("#show-login");

loginForm.addEventListener("submit", async(event)=> {
  event.preventDefault();
  loginSuccess.hidden = true;
  loginError.hidden = true;
  loginSubmit.disabled = true;
  loginSubmit.textContent = "Logging in...";
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  try {
    const user = await login({
      email: email,
      password: password
  });
  welcomeMessage.textContent = `Welcome, ${user.display_name}!`;
  loginSection.hidden = true;
  dashboardSection.hidden = false;
  } catch (error){
    loginError.textContent = error.message;
    loginError.hidden = false;
  } finally{
    loginSubmit.disabled = false;
    loginSubmit.textContent = "Login";
  }
});

registerForm.addEventListener("submit", async(event) => {
  event.preventDefault();
  registerSubmit.disabled = true;
  registerError.hidden = true;
  loginSuccess.hidden = true;
  registerSubmit.textContent = "Creating account...";
  const displayName = registerName.value.trim();
  const email = registerEmail.value.trim();
  const password = registerPassword.value;
  try{
    await register({
      display_name : displayName,
      email : email,
      password : password,
    })
    loginSuccess.textContent = "Account created successfully! Please log in.";
    loginSuccess.hidden = false;
    loginError.hidden = true;
    registerForm.reset()
    registerSection.hidden = true;
    loginSection.hidden = false;
  }catch (error){
    registerError.textContent = error.message;
    registerError.hidden = false;
  }finally{
    registerSubmit.disabled = false;
    registerSubmit.textContent = "Register User";
  }
})

logoutButton.addEventListener("click", () => {
  logout();

  loginForm.reset();
  loginError.hidden = true;
  loginSuccess.hidden = true;

  dashboardSection.hidden = true;
  loginSection.hidden = false;
});

showRegister.addEventListener("click", (event) => {
  event.preventDefault();
  loginForm.reset()
  loginError.hidden = true;
  loginSuccess.hidden = true;
  loginSection.hidden = true;
  registerSection.hidden = false;
  registerError.hidden = true;
});
showLogin.addEventListener("click", (event) => {
  event.preventDefault();
  registerForm.reset()
  registerError.hidden = true;
  registerSection.hidden = true;
  loginSection.hidden = false;
})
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
