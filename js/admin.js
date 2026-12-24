

import { auth } from "./firebase.js";

import {
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const loginForm = document.getElementById("adminLoginForm");
const message = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const button = loginForm.querySelector("button");

  button.disabled = true;
  button.textContent = "Logging in...";
  message.textContent = "";

  try {
    await signInWithEmailAndPassword(auth, email, password);

    message.textContent = "Login successful!";
    message.style.color = "green";

    window.location.href = "dashboard.html";

  } catch (error) {
    console.error("Firebase Login Error:", error);

    message.textContent =
      error.code === "auth/invalid-credential"
        ? "Invalid Gmail or password."
        : "Login failed: " + error.code;

    message.style.color = "red";

  } finally {
    button.disabled = false;
    button.textContent = "Login to Dashboard";
  }
});
