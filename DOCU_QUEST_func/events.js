import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getFirestore, collection, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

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

const eventsContainer = document.getElementById("eventsContainer");
const eventsCollectionRef = collection(db, "eventsPosts");
const eventsQuery = query(eventsCollectionRef, orderBy("timestamp", "desc"));

// Render single event with better UI
function renderEvent(data) {
  const div = document.createElement("div");
  div.classList.add("event-box");
  div.style.border = "1px solid #ccc";
  div.style.borderRadius = "8px";
  div.style.padding = "15px";
  div.style.marginBottom = "15px";
  div.style.background = "#f9f9f9";
  div.style.display = "flex";
  div.style.flexDirection = "column";
  div.style.gap = "10px";

  // Image styling: limit max width and height, maintain aspect ratio
  let imgHTML = "";
  if (data.imageBase64) {
    imgHTML = `<img src="${data.imageBase64}" 
      style="display:center max-width:600px; max-height:400px; width:auto; height:auto; border-radius:5px;">`;
  }

  div.innerHTML = `
    <h2>${data.title}</h2>
    <p style="margin:0;">${data.description}</p>
    <p style="margin:0;"><strong>Date:</strong> ${data.date} | <strong>Location:</strong> ${data.location}</p>
    ${imgHTML}
  `;

  eventsContainer.appendChild(div);
}

// Listen for real-time updates
onSnapshot(eventsQuery, (snapshot) => {
  eventsContainer.innerHTML = ""; // clear container first
  if (snapshot.empty) {
    eventsContainer.innerHTML = "<p>No upcoming events.</p>";
    return;
  }
  snapshot.forEach(docSnap => {
    renderEvent(docSnap.data());
  });
});
