
import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const form = document.getElementById("bookingForm");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const location = document.getElementById("location").value.trim();
  const details = document.getElementById("details").value.trim();

  if (!name || !location || !details || !/^[0-9]{10}$/.test(phone)) {
    alert("Please enter valid booking details.");
    return;
  }

  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Sending...";

  try {
    await addDoc(collection(db, "bookings"), {
      name,
      phone,
      location,
      details,
      status: "Pending",
      createdAt: serverTimestamp()
    });

    alert("Booking request submitted successfully!");
    form.reset();

  } catch (error) {
    console.error(error);
    alert("Booking failed. Please try again later.");
  } finally {
    button.disabled = false;
    button.textContent = "Send Booking Request";
  }
});

