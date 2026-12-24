
import { db, auth } from "./firebase.js";

import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

// HTML elements
const ownerForm = document.getElementById("ownerForm");
const ownerList = document.getElementById("ownerList");

const ownerName = document.getElementById("ownerName");
const ownerPhone = document.getElementById("ownerPhone");
const ownerLocation = document.getElementById("ownerLocation");
const availability = document.getElementById("availability");

const saveOwnerBtn = document.getElementById("saveOwnerBtn");
const backBtn = document.getElementById("backBtn");
const logoutBtn = document.getElementById("logoutBtn");

let editingOwnerId = null;

// Clean Indian phone number
function cleanIndianPhone(phone) {
  let number = String(phone || "").replace(/\D/g, "");

  if (number.startsWith("91") && number.length === 12) {
    number = number.substring(2);
  }

  if (number.startsWith("0") && number.length === 11) {
    number = number.substring(1);
  }

  return /^[6-9]\d{9}$/.test(number) ? number : "";
}

// Authentication check
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "admin.html";
    return;
  }

  await loadOwners();
});

// Load owners
async function loadOwners() {
  ownerList.textContent = "Loading owners...";

  try {
    ownerList.textContent = "Connecting to Firestore...";
    const snapshot = await getDocs(collection(db, "owners"));

    ownerList.replaceChildren();

    if (snapshot.empty) {
      ownerList.textContent = "No JCB owners added yet.";
      return;
    }

    snapshot.forEach((ownerDoc) => {
      const data = ownerDoc.data();

      const name = data.name || data.ownerName || "Owner";
      const phone = data.phone || data.ownerPhone || "";
      const location = data.location || data.ownerLocation || "";
      const status = data.availability || "Not Available";

      const card = document.createElement("div");

      card.style.padding = "15px";
      card.style.margin = "12px 0";
      card.style.border = "1px solid #ccc";
      card.style.borderRadius = "10px";

      const title = document.createElement("h3");
      title.textContent = name;

      const phoneText = document.createElement("p");
      phoneText.textContent = "WhatsApp: " + phone;

      const locationText = document.createElement("p");
      locationText.textContent = "Location: " + location;

      const statusText = document.createElement("p");
      statusText.textContent = "Availability: " + status;

      // WhatsApp button
      const phoneNumber = cleanIndianPhone(phone);

      const whatsapp = document.createElement("a");
      whatsapp.textContent = "Contact on WhatsApp";
      whatsapp.style.display = "inline-block";
      whatsapp.style.padding = "10px";
      whatsapp.style.margin = "5px";
      whatsapp.style.background = "#25D366";
      whatsapp.style.color = "white";
      whatsapp.style.textDecoration = "none";
      whatsapp.style.borderRadius = "6px";

      if (phoneNumber) {
        whatsapp.href = "https://wa.me/91" + phoneNumber;
        whatsapp.target = "_blank";
        whatsapp.rel = "noopener noreferrer";
      } else {
        whatsapp.textContent = "Invalid WhatsApp Number";
        whatsapp.style.background = "#999";
        whatsapp.removeAttribute("href");
      }

      // Edit button
      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.type = "button";

      editBtn.addEventListener("click", () => {
        ownerName.value = name;
        ownerPhone.value = phone;
        ownerLocation.value = location;
        availability.value = status;

        editingOwnerId = ownerDoc.id;
        saveOwnerBtn.textContent = "Update Owner";

        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      });

      // Delete button
      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.type = "button";

      deleteBtn.addEventListener("click", async () => {
        const confirmDelete = confirm(
          "Are you sure you want to delete this owner?"
        );

        if (!confirmDelete) return;

        try {
          await deleteDoc(doc(db, "owners", ownerDoc.id));
          await loadOwners();
        } catch (error) {
          console.error(error);
          alert("Unable to delete owner. Please try again.");
        }
      });

      card.append(
        title,
        phoneText,
        locationText,
        statusText,
        whatsapp,
        editBtn,
        deleteBtn
      );

      ownerList.appendChild(card);
    });

  } catch (error) {
    console.error("Owner loading error:", error);

    ownerList.textContent =
      "Error loading owners: " + error.code;
  }
}

// Add or update owner
ownerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = ownerName.value.trim();
  const phone = cleanIndianPhone(ownerPhone.value);
  const location = ownerLocation.value.trim();
  const status = availability.value;

  if (!name || !phone || !location) {
    alert("Please enter all owner details correctly.");
    return;
  }

  saveOwnerBtn.disabled = true;
  saveOwnerBtn.textContent = "Saving...";

  try {
    const ownerData = {
      name: name,
      phone: phone,
      location: location,
      ownerName: name,
      ownerPhone: phone,
      ownerLocation: location,
      availability: status
    };

    if (editingOwnerId) {
      await updateDoc(
        doc(db, "owners", editingOwnerId),
        ownerData
      );

      alert("Owner updated successfully!");
      editingOwnerId = null;

    } else {
      ownerData.createdAt = serverTimestamp();

      await addDoc(
        collection(db, "owners"),
        ownerData
      );

      alert("New owner added successfully!");
    }

    ownerForm.reset();
    saveOwnerBtn.textContent = "Save Owner";

    await loadOwners();

  } catch (error) {
    console.error("Save owner error:", error);
    alert("Unable to save owner: " + error.code);

  } finally {
    saveOwnerBtn.disabled = false;

    if (editingOwnerId) {
      saveOwnerBtn.textContent = "Update Owner";
    } else {
      saveOwnerBtn.textContent = "Save Owner";
    }
  }
});

// Back to dashboard
if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "dashboard.html";
  });
}

// Logout
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = "admin.html";
    } catch (error) {
      console.error(error);
      alert("Logout failed. Please try again.");
    }
  });
}
