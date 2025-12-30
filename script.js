/************************************************************
 * FIREBASE INITIALIZATION (ADD YOUR REAL CONFIG HERE)
 ************************************************************/
const firebaseConfig = {
  apiKey: "AIzaSyDxa42BmlYzTqGImL9eJ3gfhdlwARZ4QOM",
  authDomain: "ot-schedular-45a66.firebaseapp.com",
  projectId: "ot-schedular-45a66",
  storageBucket: "ot-schedular-45a66.firebasestorage.app",
  messagingSenderId: "103995368180",
  appId: "1:103995368180:web:f01c6174c16fe90ec3f4a1",
  measurementId: "G-DHVGGGWNC1"
};


// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore
const db = firebase.firestore();


/************************************************************
 * LOGGING FUNCTION
 ************************************************************/
function log(message) {
    console.log(`[LOG] ${new Date().toLocaleString()} : ${message}`);
}

/************************************************************
 * USER PAGE — DISPLAY OPERATIONS (from Firebase)
 ************************************************************/
async function displayOperations() {
    const opsList = document.getElementById("ops");
    if (!opsList) return; // Not on user page

    opsList.innerHTML = "<p>Loading...</p>";

    try {
        const snapshot = await db.collection("operations")
            .orderBy("createdAt", "desc")
            .get();

        opsList.innerHTML = "";

        if (snapshot.empty) {
            opsList.innerHTML = "<p>No surgeries scheduled.</p>";
            return;
        }

        snapshot.forEach(doc => {
            const op = doc.data();

            const card = document.createElement("div");
            card.classList.add("user-card");

            card.innerHTML = `
                <h3>${op.patient}</h3>
                <p><strong>Operation:</strong> ${op.type}</p>
                <p><strong>OT Room:</strong> ${op.ot}</p>
                <p><strong>Doctor:</strong> ${op.doctor}</p>
            `;

            opsList.appendChild(card);
        });

        log("User: Surgeries loaded successfully");
    } 
    catch (error) {
        console.error("Error loading surgeries:", error);
        opsList.innerHTML = "<p>Error loading data.</p>";
    }
}

/************************************************************
 * ADMIN PAGE — ADD OPERATION (to Firebase)
 ************************************************************/
function setupAdminForm() {
    const form = document.getElementById("add-op");
    if (!form) return; // Not on admin page

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const patient = document.getElementById("patient").value.trim();
        const type = document.getElementById("type").value.trim();
        const ot = document.getElementById("ot").value.trim();
        const doctor = document.getElementById("doctor").value.trim();

        if (!patient || !type || !ot || !doctor) {
            alert("Please fill all fields");
            return;
        }

        try {
            await db.collection("operations").add({
                patient,
                type,
                ot: Number(ot),
                doctor,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
  


            log(`Admin: Added new surgery for ${patient}`);
            alert("Surgery added to Firebase!");

            form.reset();
        } 
        catch (error) {
            console.error(error);
            alert("Error adding surgery.");
        }
    });
}

/************************************************************
 * ADMIN PAGE — SHOW OPERATIONS (from Firebase)
 ************************************************************/
async function displayAdminOperations() {
    const adminList = document.getElementById("adminOpsList");
    if (!adminList) return; // Not on admin page

    adminList.innerHTML = "<p>Loading...</p>";

    try {
        const snapshot = await db.collection("operations")
            .orderBy("createdAt", "desc")
            .get();

        adminList.innerHTML = "";

        if (snapshot.empty) {
            adminList.innerHTML = "<p>No surgeries found.</p>";
            return;
        }

        snapshot.forEach(doc => {
            const op = doc.data();

            const card = document.createElement("div");
            card.classList.add("admin-card");

            card.innerHTML = `
                <h3>${op.patient}</h3>
                <p><strong>Operation:</strong> ${op.type}</p>
                <p><strong>OT Room:</strong> ${op.ot}</p>
                <p><strong>Doctor:</strong> ${op.doctor}</p>
            `;

            adminList.appendChild(card);
        });

        log("Admin: Surgeries loaded successfully");
    } 
    catch (error) {
        console.error(error);
        adminList.innerHTML = "<p>Error loading surgeries.</p>";
    }
}

/************************************************************
 * PAGE LOADER (runs on every page)
 ************************************************************/
document.addEventListener("DOMContentLoaded", () => {
    log("Page loaded");

    displayOperations();        // For user.html
    setupAdminForm();           // For admin.html
    displayAdminOperations();   // For admin.html
});

