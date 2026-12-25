
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const ownerForm = document.getElementById("ownerForm");
const ownerList = document.getElementById("ownerList");
ownerList.textContent = "JAVASCRIPT WORKING";
alert("OWNERS JS LOADED");
const saveBtn = document.getElementById("saveOwnerBtn");

let currentUser = null;

function cleanIndianPhone(value) {
  let number = String(value || "").replace(/\D/g, "");

  if (number.startsWith("91") && number.length === 12) {
    number = number.slice(2);
  }

  if (number.startsWith("0") && number.length === 11) {
    number = number.slice(1);
  }

  return /^[6-9][0-9]{9}$/.test(number) ? number : null;
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "admin.html";
    return;
  }

  currentUser = user; ownerList.textContent = "Admin verified. Loading JCB owners...";
  await loadOwners();
});

// Add owner
ownerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) return;

  const name = document.getElementById("ownerName").value.trim();
  const phone = cleanIndianPhone(
    document.getElementById("ownerPhone").value
  );
  const location = document.getElementById("ownerLocation").value.trim();
  const availability = document.getElementById("availability").value;

  if (!name || !phone || !location) {
    alert("Please enter valid owner details.");
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  try {
    await addDoc(collection(db, "owners"), {
      name,
      phone,
      location,
      ownerName: name,
      ownerPhone: phone,
      ownerLocation: location,
      availability,
      createdAt: serverTimestamp()
    });

    alert("Owner added successfully!");
    ownerForm.reset();
    await loadOwners();

  } catch (error) {
    console.error(error);
    alert("Save failed: " + error.code);

  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Owner";
  }
});

// Load owners
async function loadOwners() {
  if (!currentUser) return;

  ownerList.textContent = "LOAD FUNCTION RUNNING";

  try {
    const snapshot = await Promise.race([
  getDocs(collection(db, "owners")),
  new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error("FIRESTORE TIMEOUT")),
      15000
    )
  )
]);

    ownerList.replaceChildren();

    if (snapshot.empty) {
      ownerList.textContent = "No JCB owners found.";
      return;
    }

    snapshot.forEach((ownerDoc) => {
      const data = ownerDoc.data();

      const name = data.name || data.ownerName || "Owner";
      const phone = data.phone || data.ownerPhone || "";
      const location = data.location || data.ownerLocation || "";
      const availability = data.availability || "Unknown";

      const card = document.createElement("div");
      card.style.padding = "15px";
      card.style.margin = "12px 0";
      card.style.border = "1px solid #ccc";
      card.style.borderRadius = "10px";

      const title = document.createElement("h3");
      title.textContent = name;

      const phoneText = document.createElement("p");
      phoneText.textContent = "Phone: " + phone;

      const locationText = document.createElement("p");
      locationText.textContent = "Location: " + location;

      const availabilityText = document.createElement("p");
      availabilityText.textContent = "Availability: " + availability;

      // WhatsApp button - admin page only
      const whatsapp = document.createElement("a");
      const cleanPhone = cleanIndianPhone(phone);

      whatsapp.textContent = "Contact on WhatsApp";
      whatsapp.style.display = "inline-block";
      whatsapp.style.padding = "10px 15px";
      whatsapp.style.margin = "5px";
      whatsapp.style.background = "#25D366";
      whatsapp.style.color = "white";
      whatsapp.style.textDecoration = "none";
      whatsapp.style.borderRadius = "6px";

      if (cleanPhone) {
        whatsapp.href = "https://wa.me/91" + cleanPhone;
        whatsapp.target = "_blank";
        whatsapp.rel = "noopener noreferrer";
      } else {
        whatsapp.textContent = "Invalid WhatsApp number";
      }

      // Edit
      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";

      editBtn.addEventListener("click", async () => {
        const newName = prompt("Owner name:", name);
        if (newName === null) return;

        const newPhone = prompt("WhatsApp number:", phone);
        if (newPhone === null) return;

        const newLocation = prompt("Location:", location);
        if (newLocation === null) return;

        const newAvailability = prompt(
          "Available / Busy / Not Available:",
          availability
        );

        if (newAvailability === null) return;

        const validPhone = cleanIndianPhone(newPhone);
        const validName = newName.trim();
        const validLocation = newLocation.trim();
        const validAvailability = newAvailability.trim();

        if (
          validName.length < 2 ||
          !validPhone ||
          validLocation.length < 2 ||
          !["Available", "Busy", "Not Available"].includes(validAvailability)
        ) {
          alert("Please enter valid details.");
          return;
        }

        try {
          await updateDoc(doc(db, "owners", ownerDoc.id), {
            name: validName,
            phone: validPhone,
            location: validLocation,
            ownerName: validName,
            ownerPhone: validPhone,
            ownerLocation: validLocation,
            availability: validAvailability
          });

          await loadOwners();
          alert("Owner updated!");

        } catch (error) {
          console.error(error);
          alert("Update failed: " + error.code);
        }
      });

      // Delete
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";

      deleteBtn.addEventListener("click", async () => {
        if (!confirm("Delete this owner?")) return;

        try {
          await deleteDoc(doc(db, "owners", ownerDoc.id));
          await loadOwners();

        } catch (error) {
          console.error(error);
          alert("Delete failed: " + error.code);
        }
      });

      card.append(
        title,
        phoneText,
        locationText,
        availabilityText,
        whatsapp,
        editBtn,
        deleteBtn
      );

      ownerList.appendChild(card);
    });

  } catch (error) {
    console.error("Owner loading error:", error);
    ownerList.textContent =
  "ERROR: " + (error.code || error.message);
  }
});

// Back
document.getElementById("backBtn").addEventListener("click", () => {
  window.location.href = "dashboard.html";
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "admin.html";
});
