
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
  deleteDoc
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

const ownerName = document.getElementById("ownerName");
const ownerPhone = document.getElementById("ownerPhone");
const ownerLocation = document.getElementById("ownerLocation");
const availability = document.getElementById("availability");

const saveOwnerBtn = document.getElementById("saveOwnerBtn");
const ownerList = document.getElementById("ownerList");
const logoutBtn = document.getElementById("logoutBtn");
const backBtn = document.getElementById("backBtn");

let currentUser = null;
let editingId = null;

function cleanIndianPhone(phone) {
  let number = phone.replace(/\D/g, "");

  if (number.startsWith("91") && number.length === 12) {
    number = number.slice(2);
  }

  if (number.startsWith("0") && number.length === 11) {
    number = number.slice(1);
  }

  return number;
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "admin.html";
    return;
  }

  currentUser = user;
  await loadOwners();
});

async function loadOwners() {
  if (!currentUser || !ownerList) return;

  ownerList.textContent = "Loading owners...";

  try {
    const snapshot = await getDocs(collection(db, "owners"));

    ownerList.replaceChildren();

    if (snapshot.empty) {
      ownerList.textContent = "No owners found.";
      return;
    }

    snapshot.forEach((ownerDoc) => {
      const data = ownerDoc.data();

      const card = document.createElement("div");
      card.style.padding = "15px";
      card.style.margin = "10px 0";
      card.style.border = "1px solid #ccc";
      card.style.borderRadius = "10px";

      const name = document.createElement("h3");
      name.textContent = data.ownerName || "Owner";

      const phone = document.createElement("p");
      phone.textContent = "Phone: " + (data.ownerPhone || "");

      const location = document.createElement("p");
      location.textContent = "Location: " + (data.ownerLocation || "");

      const status = document.createElement("p");
      status.textContent = "Availability: " + (data.availability || "");

      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";

      editBtn.onclick = () => {
        ownerName.value = data.ownerName || "";
        ownerPhone.value = data.ownerPhone || "";
        ownerLocation.value = data.ownerLocation || "";
        availability.value = data.availability || "";
        editingId = ownerDoc.id;
        saveOwnerBtn.textContent = "Update Owner";
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";

      deleteBtn.onclick = async () => {
        if (!confirm("Delete this owner?")) return;

        try {
          await deleteDoc(doc(db, "owners", ownerDoc.id));
          await loadOwners();
        } catch (error) {
          alert("Delete failed: " + error.code);
        }
      };

      card.append(name, phone, location, status, editBtn, deleteBtn);
      ownerList.appendChild(card);
    });

  } catch (error) {
    console.error("Owner loading error:", error);
    ownerList.textContent = "Error: " + error.code;
  }
}

saveOwnerBtn.addEventListener("click", async (event) => {
  event.preventDefault();

  if (!currentUser) return;

  const phone = cleanIndianPhone(ownerPhone.value);

  if (
    ownerName.value.trim().length < 2 ||
    phone.length !== 10 ||
    ownerLocation.value.trim().length < 2
  ) {
    alert("Please enter valid owner details.");
    return;
  }

  const ownerData = {
    ownerName: ownerName.value.trim(),
    ownerPhone: phone,
    ownerLocation: ownerLocation.value.trim(),
    availability: availability.value
  };

  saveOwnerBtn.disabled = true;

  try {
    if (editingId) {
      await updateDoc(doc(db, "owners", editingId), ownerData);
      editingId = null;
    } else {
      await addDoc(collection(db, "owners"), ownerData);
    }

    ownerName.value = "";
    ownerPhone.value = "";
    ownerLocation.value = "";
    availability.value = "";

    saveOwnerBtn.textContent = "Save Owner";

    await loadOwners();

  } catch (error) {
    console.error(error);
    alert("Save failed: " + error.code);
  } finally {
    saveOwnerBtn.disabled = false;
  }
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "admin.html";
  });
}

if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "dashboard.html";
  });
}
