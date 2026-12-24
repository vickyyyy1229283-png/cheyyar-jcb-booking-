
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const bookingList = document.getElementById("bookingList");
const refreshBtn = document.getElementById("refreshBtn");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "admin.html";
    return;
  }

  currentUser = user;
  await loadBookings();
});

async function loadBookings() {
  if (!currentUser || !bookingList) return;

  bookingList.textContent = "Loading bookings...";

  try {
    const bookingQuery = query(
      collection(db, "bookings"),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(bookingQuery);

    bookingList.replaceChildren();

    if (snapshot.empty) {
      bookingList.textContent = "No bookings found.";
      return;
    }

    snapshot.forEach((booking) => {
      const data = booking.data();
      const card = document.createElement("div");

      card.style.padding = "15px";
      card.style.margin = "12px 0";
      card.style.border = "1px solid #ccc";
      card.style.borderRadius = "10px";

      const title = document.createElement("h3");
      title.textContent = data.name || "Customer";

      const phone = document.createElement("p");
      phone.textContent = "Phone: " + (data.phone || "");

      const location = document.createElement("p");
      location.textContent = "Location: " + (data.location || "");

      const details = document.createElement("p");
      details.textContent = "Work: " + (data.details || "");

      const status = document.createElement("p");
      status.textContent = "Status: " + (data.status || "Pending");

      card.append(title, phone, location, details, status);

      ["Accepted", "Rejected", "Completed"].forEach((newStatus) => {
        const button = document.createElement("button");
        button.textContent = newStatus;
        button.style.margin = "5px";

        button.addEventListener("click", async () => {
          button.disabled = true;

          try {
            await updateDoc(
              doc(db, "bookings", booking.id),
              { status: newStatus }
            );

            await loadBookings();

          } catch (error) {
            console.error(error);
            alert("Status update failed: " + error.code);
            button.disabled = false;
          }
        });

        card.appendChild(button);
      });

      bookingList.appendChild(card);
    });

  } catch (error) {
    console.error("Booking Error:", error);

    bookingList.textContent =
      "Error: " + error.code + " - " + error.message;
  }
}

if (refreshBtn) {
  refreshBtn.addEventListener("click", loadBookings);
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "admin.html";
  });
}
