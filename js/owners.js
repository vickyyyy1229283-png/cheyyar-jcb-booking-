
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

// HTML elements
const ownerForm = document.getElementById("ownerForm");
const ownerList = document.getElementById("ownerList");
const saveBtn = document.getElementById("saveOwnerBtn");
const backBtn = document.getElementById("backBtn");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;

// Clean Indian mobile number
function cleanIndianPhone(value) {
  let number = String(value || "").replace(/\D/g, "");

  if (number.startsWith("91") && number.length === 12) {
    number = number.slice(2);
  }

  if (number.startsWith("0") && number.length === 11) {
    number = number.slice(1);
  }

  if (!/^[6-9][0-9]{9}$/.test(number)) {
    return null;
  }

  return number;
}

// Authentication
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "admin.html";
    return;
  }

  currentUser = user;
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

  if (
    name.length < 2 ||
    !phone ||
    location.length < 2
  ) {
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
      availability,
      createdAt: serverTimestamp()
    });

    alert("JCB owner added successfully!");

    ownerForm.reset();
    await loadOwners();

  } catch (error) {
    console.error("Save owner error:", error);
    alert("Unable to save owner: " + error.code);

  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Owner";
  }
});

// Load owners
async function loadOwners() {
  if (!currentUser) return;

  ownerList.textContent = "Loading owners...";

  try {
    const snapshot = await getDocs(collection(db, "owners"));

    ownerList.replaceChildren();

    if (snapshot.empty) {
      ownerList.textContent = "No JCB owners added yet.";
      return;
    }

    snapshot.forEach((ownerDoc) => {
      const data = ownerDoc.data();

      const card = document.createElement("div");

      card.style.padding = "15px";
      card.style.margin = "12px 0";
      card.style.border = "1px solid #ccc";
      card.style.borderRadius = "10px";

      const title = document.createElement("h3");
      title.textContent = data.name || "Owner";

      const phone = document.createElement("p");
      phone.textContent = "Phone: " + (data.phone || "");

      const location = document.createElement("p");
      location.textContent = "Location: " + (data.location || "");

      const availability = document.createElement("p");
      availability.textContent =
        "Availability: " + (data.availability || "Unknown");

      // WhatsApp button
      const whatsapp = document.createElement("a");
      const phoneNumber = cleanIndianPhone(data.phone);

      whatsapp.textContent = "Contact on WhatsApp";
      whatsapp.style.display = "inline-block";
      whatsapp.style.padding = "10px 15px";
      whatsapp.style.margin = "5px";
      whatsapp.style.background = "#25D366";
      whatsapp.style.color = "#ffffff";
      whatsapp.style.textDecoration = "none";
      whatsapp.style.borderRadius = "6px";

      if (phoneNumber) {
        whatsapp.href = "https://wa.me/91" + phoneNumber;
        whatsapp.target = "_blank";
        whatsapp.rel = "noopener noreferrer";
      } else {
        whatsapp.textContent = "Invalid WhatsApp number";
        whatsapp.removeAttribute("href");
      }

      // Edit button
      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";

      editBtn.addEventListener("click", async () => {
        const newName = prompt("Owner name:", data.name || "");
        if (newName === null) return;

        const newPhone = prompt("WhatsApp number:", data.phone || "");
        if (newPhone === null) return;

        const newLocation = prompt("JCB location:", data.location || "");
        if (newLocation === null) return;

        const newAvailability = prompt(
          "Availability: Available / Busy / Not Available",
          data.availability || "Available"
        );

        if (newAvailability === null) return;

        const cleanName = newName.trim();
        const cleanPhone = cleanIndianPhone(newPhone);
        const cleanLocation = newLocation.trim();
        const cleanAvailability = newAvailability.trim();

        if (
          cleanName.length < 2 ||
          !cleanPhone ||
          cleanLocation.length < 2 ||
          !["Available", "Busy", "Not Available"].includes(cleanAvailability)
        ) {
          alert("Invalid owner details.");
          return;
        }

        try {
          await updateDoc(doc(db, "owners", ownerDoc.id), {
            name: cleanName,
            phone: cleanPhone,
            location: cleanLocation,
            availability: cleanAvailability
          });

          alert("Owner updated successfully!");
          await loadOwners();

        } catch (error) {
          console.error("Update error:", error);
          alert("Owner update failed: " + error.code);
        }
      });

      // Delete button
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";

      deleteBtn.addEventListener("click", async () => {
        if (!confirm("Delete this JCB owner?")) return;

        try {
          await deleteDoc(doc(db, "owners", ownerDoc.id));

          alert("Owner deleted successfully!");
          await loadOwners();

        } catch (error) {
          console.error("Delete error:", error);
          alert("Delete failed: " + error.code);
        }
      });

      card.append(
        title,
        phone,
        location,
        availability,
        whatsapp,
        editBtn,
        deleteBtn
      );

      ownerList.appendChild(card);
    });

  } catch (error) {
    console.error("Load owners error:", error);
    ownerList.textContent = "Unable to load owners: " + error.code;
  }
}

// Back to dashboard
if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "dashboard.html";
  });
}

// Logout
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "admin.html";
  });
}
