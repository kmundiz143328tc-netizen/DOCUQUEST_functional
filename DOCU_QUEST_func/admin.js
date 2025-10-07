import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCcDEXiSGn3xIw2lyfm6_KPFCesrzUiqq8",
  authDomain: "docuest2.firebaseapp.com",
  projectId: "docuest2",
  storageBucket: "docuest2.appspot.com",
  messagingSenderId: "390956783195",
  appId: "1:390956783195:web:3d2a3f2d10c85e311c117e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const barangay = "Kapatagan";

// -------------------- LOAD RESIDENTS --------------------
async function loadResidents() {
  const tableBody = document.querySelector(".residents-table tbody");
  tableBody.innerHTML = `<tr><td colspan="7">Loading residents...</td></tr>`;

  try {
    const snapshot = await getDocs(collection(db, `barangays/${barangay}/residents`));
    tableBody.innerHTML = "";

    let male = 0, female = 0, voters = 0;

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${data.firstName}</td>
        <td>${data.lastName}</td>
        <td>${data.age}</td>
        <td>${data.gender}</td>
        <td>${data.address}</td>
        <td>${data.isVoter ? "Yes" : "No"}</td>
        <td>
          <button class="delete-resident-btn" onclick="deleteResident('${docSnap.id}')">Delete</button>
        </td>
      `;
      tableBody.appendChild(row);

      if (data.gender === "Male") male++;
      if (data.gender === "Female") female++;
      if (data.isVoter) voters++;
    });

    // Update dashboard summary
    document.getElementById("populationCount").textContent = snapshot.size;
    document.getElementById("maleCount").textContent = male;
    document.getElementById("femaleCount").textContent = female;
    document.getElementById("voterCount").textContent = voters;

    document.getElementById("dashboardPopulationCount").textContent = snapshot.size;
    document.getElementById("dashboardMaleCount").textContent = male;
    document.getElementById("dashboardFemaleCount").textContent = female;
    document.getElementById("dashboardVoterCount").textContent = voters;

  } catch (err) {
    console.error(err);
    tableBody.innerHTML = `<tr><td colspan="7">Failed to load residents.</td></tr>`;
  }
}

// -------------------- ADD RESIDENT --------------------
window.addResident = async function() {
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const age = parseInt(document.getElementById("age").value);
  const gender = document.getElementById("gender").value;
  const address = document.getElementById("address").value.trim();
  const isVoter = document.getElementById("isVoter").checked;

  if (!firstName || !lastName || !age || !gender || !address) {
    alert("Please fill all fields");
    return;
  }

  try {
    await addDoc(collection(db, `barangays/${barangay}/residents`), {
      firstName, lastName, age, gender, address, isVoter
    });

    document.getElementById("firstName").value = "";
    document.getElementById("lastName").value = "";
    document.getElementById("age").value = "";
    document.getElementById("gender").value = "";
    document.getElementById("address").value = "";
    document.getElementById("isVoter").checked = false;

    await loadResidents();
    alert("Resident added successfully!");
  } catch (err) {
    console.error(err);
    alert("Failed to add resident");
  }
};

// -------------------- DELETE RESIDENT --------------------
window.deleteResident = async function(docId) {
  if (!confirm("Are you sure you want to delete this resident?")) return;
  await deleteDoc(doc(db, `barangays/${barangay}/residents/${docId}`));
  await loadResidents();
};

// -------------------- LOAD REQUESTS --------------------
async function loadRequests() {
  const latestRequests = document.getElementById("latestRequests");
  const requestList = document.getElementById("requestList");

  latestRequests.innerHTML = "<p>Loading...</p>";
  requestList.innerHTML = "<p>Loading...</p>";

  try {
    const snapshot = await getDocs(collection(db, `formSubmissions/${barangay}/submissions`));
    latestRequests.innerHTML = "";
    requestList.innerHTML = "";

    if (snapshot.empty) {
      latestRequests.innerHTML = "<p>No recent requests.</p>";
      requestList.innerHTML = "<p>No requests found.</p>";
      return;
    }

    let pendingCount = 0;

    snapshot.forEach((docSnap, index) => {
      const data = docSnap.data();
      const emailed = data.emailed || false;
      const email = data.email || "";

      if (!emailed) pendingCount++;

      if (index < 3) {
        const recent = document.createElement("div");
        recent.innerHTML = `<p><strong>${data.firstName} ${data.lastName}</strong> – ${data.purpose || "N/A"} ${emailed ? "(Emailed)" : ""}</p><hr>`;
        latestRequests.appendChild(recent);
      }

      const item = document.createElement("div");
      item.classList.add("request-card");

      const emailBtnClass = emailed ? "sent" : "";
      const emailBtnText = emailed ? "Sent ✔" : "Send Email";

      item.innerHTML = `
        <p><strong>Full Name:</strong> ${data.firstName} ${data.lastName}</p>
        <p><strong>Email:</strong> ${email || "N/A"}</p>
        <p><strong>Contact:</strong> ${data.mobile || "N/A"}</p>
        <p><strong>Address:</strong> ${data.address || "N/A"}</p>
        <p><strong>Purpose:</strong> ${data.purpose || "N/A"}</p>
        <p><strong>Date Submitted:</strong> ${data.submittedAt ? new Date(data.submittedAt.seconds*1000).toLocaleString() : "N/A"}</p>
        <button class="emailBtn ${emailBtnClass}" data-email="${email}" data-name="${data.firstName} ${data.lastName}" data-docid="${docSnap.id}" ${emailed ? "disabled" : ""}>
          <i class="fa-solid fa-envelope"></i> ${emailBtnText}
        </button>
        <button class="deleteRequestBtn" data-docid="${docSnap.id}"><i class="fa-solid fa-trash"></i> Delete</button>
        <hr>
      `;
      requestList.appendChild(item);
    });

    document.getElementById("latestRequests").insertAdjacentHTML('afterbegin', `<p>Pending Requests: ${pendingCount}</p>`);

    // Email button
    document.querySelectorAll(".emailBtn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const email = btn.dataset.email;
        const name = btn.dataset.name;
        const docId = btn.dataset.docid;

        if (!email) return alert("No email found in this submission.");

        try {
          await emailjs.send("service_pmxnlus","template_h5cbetu",{
            to_email: email,
            to_name: name,
            message: `Hello ${name}, your request has been received by Barangay Kapatagan. Please wait for approval.`
          });

          if (docId) {
            const requestDoc = doc(db, `formSubmissions/${barangay}/submissions/${docId}`);
            await updateDoc(requestDoc, { emailed: true });
          }

          btn.textContent = "Sent ✔";
          btn.classList.add("sent");
          btn.disabled = true;

          alert(`Email sent to ${name}`);
          await loadRequests();
        } catch(err){
          console.error(err);
          alert("Email failed to send");
        }
      });
    });

    // DELETE request button
    document.querySelectorAll(".deleteRequestBtn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const docId = btn.dataset.docid;
        if (!confirm("Are you sure you want to delete this request?")) return;
        await deleteDoc(doc(db, `formSubmissions/${barangay}/submissions/${docId}`));
        alert("Request deleted successfully!");
        await loadRequests();
      });
    });

  } catch(err) {
    console.error(err);
    latestRequests.innerHTML = "<p>Failed to load requests.</p>";
    requestList.innerHTML = "<p>Failed to load requests.</p>";
  }
}

// -------------------- INITIAL LOAD --------------------
window.addEventListener("DOMContentLoaded", async () => {
  emailjs.init("BLC4Dfh8LHngknU9Z");
  await loadResidents();
  await loadRequests();
});
// -------------------- EVENTS FUNCTIONALITY --------------------
import { serverTimestamp, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const eventsCollection = collection(db, "eventsPosts");

// Toggle Add Event Form
window.toggleAddEventForm = function () {
  const form = document.getElementById("addEventForm");
  form.style.display = form.style.display === "none" ? "block" : "none";
};

// Convert File to Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
}

// Add Event
window.addEvent = async function () {
  const title = document.getElementById("eventTitle").value.trim();
  const description = document.getElementById("eventDescription").value.trim();
  const date = document.getElementById("eventDate").value;
  const location = document.getElementById("eventLocation").value.trim();
  const imageFile = document.getElementById("eventImage").files[0];

  if (!title || !description || !date || !location) {
    alert("Please fill all fields!");
    return;
  }

  let imageBase64 = "";
  if (imageFile) imageBase64 = await fileToBase64(imageFile);

  try {
    await addDoc(eventsCollection, {
      title,
      description,
      date,
      location,
      imageBase64,
      barangay: barangay,
      timestamp: serverTimestamp()
    });

    // Clear form
    document.getElementById("eventTitle").value = "";
    document.getElementById("eventDescription").value = "";
    document.getElementById("eventDate").value = "";
    document.getElementById("eventLocation").value = "";
    document.getElementById("eventImage").value = "";

    alert("Event added successfully!");
  } catch (err) {
    console.error(err);
    alert("Failed to add event");
  }
};

// Delete Event
window.deleteEvent = async function(docId) {
  if (!confirm("Are you sure you want to delete this event?")) return;
  await deleteDoc(doc(db, "eventsPosts", docId));
};

// Render Event in Admin List
function renderEventItem(container, data, docId) {
  const div = document.createElement("div");
  div.classList.add("admin-event-box");
  div.style.border = "1px solid #ccc";
  div.style.padding = "10px";
  div.style.marginBottom = "10px";
  div.style.borderRadius = "8px";

  div.innerHTML = `
    <p><strong>${data.title}</strong></p>
    <p>${data.description}</p>
    <p><strong>Date:</strong> ${data.date} | <strong>Location:</strong> ${data.location}</p>
    ${data.imageBase64 ? `<img src="${data.imageBase64}" style="max-width:100px; margin-top:5px;">` : ""}
    <button onclick="deleteEvent('${docId}')" style="margin-top:5px; background:red; color:white; border:none; padding:3px 6px; cursor:pointer;">Delete</button>
  `;

  container.appendChild(div);
}

// Load Events in Admin
const eventsListContainer = document.getElementById("eventsList");
if (eventsListContainer) {
  const eventsQuery = query(eventsCollection, orderBy("timestamp", "desc"));
  onSnapshot(eventsQuery, (snapshot) => {
    eventsListContainer.innerHTML = "";
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      renderEventItem(eventsListContainer, data, docSnap.id);
    });
  });
}
// -------------------- LOAD EVENTS IN ADMIN DASHBOARD --------------------
const adminEventsList = document.getElementById("adminEventsList");
if (adminEventsList) {
  const adminEventsQuery = query(eventsCollection, orderBy("timestamp", "desc"));
  onSnapshot(adminEventsQuery, (snapshot) => {
    adminEventsList.innerHTML = "";
    if (snapshot.empty) {
      adminEventsList.innerHTML = "<p>No events yet.</p>";
      return;
    }

    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const eventBox = document.createElement("div");
      eventBox.style.border = "1px solid #ccc";
      eventBox.style.borderRadius = "8px";
      eventBox.style.padding = "10px";
      eventBox.style.background = "#f9f9f9";
      eventBox.style.display = "flex";
      eventBox.style.flexDirection = "column";
      eventBox.style.gap = "5px";

      eventBox.innerHTML = `
        <h3 style="margin:0; color:#2E7D32;">${data.title}</h3>
        <p style="margin:0;">${data.description}</p>
        <p style="margin:0;"><strong>Date:</strong> ${data.date}</p>
        <p style="margin:0;"><strong>Location:</strong> ${data.location}</p>
        ${data.imageBase64 ? `<img src="${data.imageBase64}" style="max-width:250px; border-radius:5px;">` : ""}
        <button onclick="deleteEvent('${docSnap.id}')" 
          style="background:red; color:white; border:none; padding:5px 8px; margin-top:5px; cursor:pointer;">
          Delete
        </button>
      `;

      adminEventsList.appendChild(eventBox);
    });
  });
}

