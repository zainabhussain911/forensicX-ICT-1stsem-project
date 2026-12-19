// ==========================================
// FEATURE 1: SHA-256 FILE HASH GENERATOR
// ==========================================
async function generateFileHash() {
    const fileInput = document.getElementById("hashFileInput");
    const resultDiv = document.getElementById("hashResult");

    // Check that the user selected a file.
    if (fileInput.files.length === 0) {
        showMessage(resultDiv, "Please select a file first.", "warning");
        return;
    }

    const file = fileInput.files[0];
    showMessage(resultDiv, "Calculating hash... Please wait.", "info");

    try {
        // Read the selected file and calculate its SHA-256 digest.
        const fileBuffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest("SHA-256", fileBuffer);

        // Convert the hash bytes into a readable hexadecimal string.
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

        resultDiv.className = "mt-3 alert alert-success";
        resultDiv.textContent = "File: " + file.name + " | SHA-256: " + hashHex;
    } catch (error) {
        showMessage(
            resultDiv,
            "Unable to calculate the hash. Try using the latest version of Chrome or Edge. " + error.message,
            "danger"
        );
    }
}


// ==========================================
// FEATURE 2: IMAGE METADATA VIEWER
// ==========================================
function viewImageMetadata() {
    const fileInput = document.getElementById("metaFileInput");
    const resultDiv = document.getElementById("metaResult");

    if (fileInput.files.length === 0) {
        showMessage(resultDiv, "Please select an image file.", "warning");
        return;
    }

    const file = fileInput.files[0];

    // Check the selected file's MIME type.
    if (!file.type.startsWith("image/")) {
        showMessage(resultDiv, "Invalid file type. Please upload an image.", "danger");
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        const image = new Image();

        image.onload = function () {
            const fileSizeKB = (file.size / 1024).toFixed(2);
            const lastModified = new Date(file.lastModified).toLocaleString();
            const aspectRatio = (image.width / image.height).toFixed(2);

            // Use textContent to display file details safely.
            resultDiv.className = "mt-3 alert alert-success";
            resultDiv.textContent =
                "File Name: " + file.name +
                " | File Size: " + fileSizeKB + " KB" +
                " | MIME Type: " + file.type +
                " | Last Modified: " + lastModified +
                " | Dimensions: " + image.width + " x " + image.height + " pixels" +
                " | Aspect Ratio: " + aspectRatio;
        };

        image.onerror = function () {
            showMessage(resultDiv, "The selected file could not be read as an image.", "danger");
        };

        image.src = event.target.result;
    };

    reader.onerror = function () {
        showMessage(resultDiv, "An error occurred while reading the image.", "danger");
    };

    reader.readAsDataURL(file);
}


// ==========================================
// FEATURE 3: EVIDENCE LOG
// ==========================================

// Load saved records from the browser's localStorage.
function getSavedEvidence() {
    try {
        return JSON.parse(localStorage.getItem("forensix_evidence")) || [];
    } catch (error) {
        return [];
    }
}

let evidenceLog = getSavedEvidence();

// Display the evidence records when the page opens.
document.addEventListener("DOMContentLoaded", loadEvidenceTable);


// Add a new evidence record after validating the form.
function addEvidence(event) {
    event.preventDefault();

    const nameInput = document.getElementById("evName");
    const descInput = document.getElementById("evDesc");
    const dateInput = document.getElementById("evDate");
    const notesInput = document.getElementById("evNotes");
    const form = document.getElementById("evidenceForm");

    const name = nameInput.value.trim();
    const description = descInput.value.trim();
    const date = dateInput.value;

    // Check required fields and show validation messages.
    nameInput.classList.toggle("is-invalid", name === "");
    descInput.classList.toggle("is-invalid", description === "");
    dateInput.classList.toggle("is-invalid", date === "");

    if (name === "" || description === "" || date === "") {
        return false;
    }

    const newEvidence = {
        id: Date.now(),
        name: name,
        description: description,
        date: date,
        notes: notesInput.value.trim()
    };

    evidenceLog.push(newEvidence);

    try {
        localStorage.setItem("forensix_evidence", JSON.stringify(evidenceLog));
    } catch (error) {
        alert("The record could not be saved in this browser.");
        evidenceLog.pop();
        return false;
    }

    form.reset();
    nameInput.classList.remove("is-invalid");
    descInput.classList.remove("is-invalid");
    dateInput.classList.remove("is-invalid");

    loadEvidenceTable();
    alert("Evidence successfully recorded!");
    return false;
}


// Show all saved evidence records in the table.
function loadEvidenceTable() {
    const tbody = document.getElementById("evidenceTableBody");
    const emptyMsg = document.getElementById("emptyMsg");
    const countBadge = document.getElementById("evCount");

    if (!tbody || !emptyMsg || !countBadge) {
        return;
    }

    tbody.innerHTML = "";
    countBadge.textContent = evidenceLog.length + " Items";

    if (evidenceLog.length === 0) {
        emptyMsg.classList.remove("d-none");
        return;
    }

    emptyMsg.classList.add("d-none");

    evidenceLog.forEach(function (evidence) {
        const row = document.createElement("tr");

        // Build table cells using textContent to avoid treating input as HTML.
        const nameCell = document.createElement("td");
        const nameStrong = document.createElement("strong");
        nameStrong.textContent = evidence.name;
        nameCell.appendChild(nameStrong);

        const notesSmall = document.createElement("small");
        notesSmall.className = "text-muted d-block";
        notesSmall.textContent = evidence.notes || "No extra notes";
        nameCell.appendChild(notesSmall);

        const dateCell = document.createElement("td");
        dateCell.textContent = evidence.date;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = evidence.description;

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-sm btn-danger";
        deleteButton.innerHTML = '<i class="bi bi-trash" aria-hidden="true"></i>';
        deleteButton.setAttribute("aria-label", "Delete evidence record");
        deleteButton.addEventListener("click", function () {
            deleteEvidence(evidence.id);
        });

        actionCell.appendChild(deleteButton);
        row.append(nameCell, dateCell, descriptionCell, actionCell);
        tbody.appendChild(row);
    });
}


// Delete a record after asking the user to confirm.
function deleteEvidence(id) {
    if (confirm("Are you sure you want to delete this evidence record?")) {
        evidenceLog = evidenceLog.filter(function (evidence) {
            return evidence.id !== id;
        });

        localStorage.setItem("forensix_evidence", JSON.stringify(evidenceLog));
        loadEvidenceTable();
    }
}


// Reusable helper for showing success, warning, or error messages.
function showMessage(element, message, type) {
    element.className = "mt-3 alert alert-" + type;
    element.textContent = message;
}
