import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCcDEXiSGn3xIw2lyfm6_KPFCesrzUiqq8",
  authDomain: "docuest2.firebaseapp.com",
  projectId: "docuest2",
  storageBucket: "docuest2.firebasestorage.app",
  messagingSenderId: "390956783195",
  appId: "1:390956783195:web:3d2a3f2d10c85e311c117e",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const barangay = "Kapatagan"; // ✅ must match admin dashboard

// Get all form input fields
const submitBtn = document.getElementById("submit-btn");

submitBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  const inputs = document.querySelectorAll(".input, .input-email");
  const formData = Array.from(inputs).map(input => input.value.trim());

  if (formData.some(val => val === "")) {
    alert("Please fill out all fields!");
    return;
  }

  const [
    firstName, middleName, lastName,
    age, status, email,
    mobile, yearsStay, purpose,
    studentName, address, relationship
  ] = formData;

  try {
    await addDoc(collection(db, `formSubmissions/${barangay}/submissions`), {
      FormName: "Certificate of Indigency",
      firstName,
      middleName,
      lastName,
      age,
      status,
      email,
      mobile,
      yearsStay,
      purpose,
      studentName,
      address,
      relationship,
      submittedAt: serverTimestamp(),
      status: "Pending"
    });

    alert("✅ Form submitted successfully!");
    inputs.forEach(i => (i.value = ""));
  } catch (error) {
    console.error("Error saving form:", error);
    alert("❌ Failed to submit form. Please try again.");
  }
});
