// YOUR JAVASCRIPT CODE FOR INDEX.HTML GOES HERE
document.addEventListener("DOMContentLoaded", startFunction);
const MAX_FILES = 5;
const MAX_SIZE_MB = 20;

async function startFunction() {
    showLoader();
    try {
        document.querySelectorAll(".file-input").forEach((input) => {
            input.addEventListener("change", () => handleFileChange(input));
        });
        const showParent2 = document.getElementById("showParent2");
        const parent2Section = document.getElementById("parent2-section");
        const showInsurance2 = document.getElementById("showInsurance2");
        const insurance2Section = document.getElementById("insurance2-section");

        // Default hidden
        parent2Section.classList.add("hidden");

        showParent2.addEventListener("change", (e) => {
            toggleSectionVisibility(parent2Section, e.target.checked);
        });

        showInsurance2.addEventListener("change", (e) => {
            toggleSectionVisibility(insurance2Section, e.target.checked);
        });

        const modal = document.createElement("div");
        modal.className = "preview-modal hidden";
        modal.innerHTML = `
        <div class="modal-content">
        <span class="modal-close">&times;</span>
        <div class="modal-body"></div>
        </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener("click", (e) => {
            if (e.target.classList.contains("preview-modal") || e.target.classList.contains("modal-close")) {
                modal.classList.add("hidden");
            }
        });


    } catch (err) {
        console.error("Error loading data:", err);
    } finally {
        hideLoader();
    }
}

function toggleSectionVisibility(section, isVisible) {
    if (isVisible) {
        section.classList.remove("hidden");
    } else {
        section.classList.add("hidden");
        clearSectionInputs(section);
    }
}

function clearSectionInputs(section) {
    section.querySelectorAll("input, select, textarea").forEach((el) => {
        if (el.type === "checkbox" || el.type === "radio") {
            el.checked = false;
        } else {
            el.value = "";
        }
    });
}

function handleFileChange(input) {
    const errorMsg = input.nextElementSibling?.nextElementSibling;
    const previewArea = input.parentElement.querySelector(".preview-area");
    const files = Array.from(input.files);

    resetFilePreview(previewArea, errorMsg);

    const validationError = validateFiles(files, input.dataset.field);
    if (validationError) {
        showFileError(errorMsg, validationError);
        input.value = "";
        return;
    }

    renderFilePreviews(input, files, previewArea);
}

function resetFilePreview(previewArea, errorMsg) {
    previewArea.innerHTML = "";
    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.classList.add("hidden");
    }
}

function validateFiles(files, fieldName) {
    if (files.length > MAX_FILES) {
        return `You can upload a maximum of ${MAX_FILES} files for ${fieldName}.`;
    }
    for (const file of files) {
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
            return `Each file must be ≤ ${MAX_SIZE_MB} MB. "${file.name}" is too large.`;
        }
    }
    return null;
}

function showFileError(errorMsg, message) {
    if (!errorMsg) return;
    errorMsg.textContent = message;
    errorMsg.classList.remove("hidden");
}

function renderFilePreviews(input, files, previewArea) {
    files.forEach((file, index) => {
        const wrapper = document.createElement("div");
        wrapper.className = "preview-wrapper";

        const removeBtn = document.createElement("span");
        removeBtn.textContent = "×";
        removeBtn.className = "remove-btn";
        removeBtn.onclick = (e) => {
            e.preventDefault();
            files.splice(index, 1);
            updateFileInput(input, files);
        };

        if (file.type.startsWith("image/")) {
            const img = document.createElement("img");
            img.className = "preview-image";
            const reader = new FileReader();
            reader.onload = (e) => (img.src = e.target.result);
            reader.readAsDataURL(file);
            img.onclick = () => openImagePreview("image", file.name, img.src);
            wrapper.appendChild(img);
        } else {
            const fileLabel = document.createElement("div");
            fileLabel.textContent = file.name;
            fileLabel.className = "file-label";
            // fileLabel.onclick = () => openImagePreview("file", file.name);
            wrapper.appendChild(fileLabel);
        }

        wrapper.appendChild(removeBtn);
        previewArea.appendChild(wrapper);
    });
}

function updateFileInput(input, files) {
    const dataTransfer = new DataTransfer();
    files.forEach((file) => dataTransfer.items.add(file));
    input.files = dataTransfer.files;
    handleFileChange(input);
}

function openImagePreview(type, fileName, src = null) {
    const modal = document.querySelector(".preview-modal");

    const modalBody = modal.querySelector(".modal-body");
    modalBody.innerHTML = "";

    if (type === "image") {
        const img = document.createElement("img");
        img.src = src;
        img.alt = fileName;
        img.className = "modal-image";
        modalBody.appendChild(img);
    } else {
        const fileInfo = document.createElement("div");
        fileInfo.className = "modal-file-info";
        fileInfo.innerHTML = `<i class="fa fa-file-text-o"></i><p>${fileName}</p>`;
        modalBody.appendChild(fileInfo);
    }

    modal.classList.remove("hidden");
}

function clearSignaturePad() {
    window.signaturePad.clear();
}

function updateFileInput(input, files) {
    const dataTransfer = new DataTransfer();
    files.forEach((f) => dataTransfer.items.add(f));
    input.files = dataTransfer.files;
    input.dispatchEvent(new Event("change"));
}

function showLoader() {
    const loader = document.getElementById("loaderOverlay");
    if (loader) loader.classList.remove("d-none");
}

function hideLoader() {
    const loader = document.getElementById("loaderOverlay");
    if (loader) loader.classList.add("d-none");
}

// Open modal
let editCard = null;

function openModal(card = null) {
    const modal = document.getElementById("serviceModal");
    const title = document.getElementById("modalTitle");
    modal.classList.remove("hidden");

    if (card) {
        // Edit mode
        editCard = card;
        title.textContent = "Edit Service Location";

        document.getElementById("location").value =
            card.dataset.location || "";
        document.getElementById("dayOfWeek").value =
            card.dataset.day || "";
        document.getElementById("startTime").value =
            card.dataset.start || "";
        document.getElementById("endTime").value =
            card.dataset.end || "";
    } else {
        // Add mode
        editCard = null;
        title.textContent = "Add Service Location";
        clearForm();
    }
}

function closeModal() {
    document.getElementById("serviceModal").classList.add("hidden");
    clearForm();
    clearErrors();
    editCard = null;
}

function clearForm() {
    document.getElementById("location").value = "";
    document.getElementById("dayOfWeek").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";
}

function saveServiceCard() {

    const isValid = validateModalFields();

    if (!isValid) {
        showToast("Oops! Some fields are missing or invalid.", "error");
        return;
    }

    const data = {
        location: document.getElementById("location").value.trim(),
        day: document.getElementById("dayOfWeek").value.trim(),
        start: document.getElementById("startTime").value,
        end: document.getElementById("endTime").value,
    };

    if (!data.location || !data.day || !data.start || !data.end) {
        alert("Please fill out all fields.");
        return;
    }

    if (editCard) {
        updateCard(editCard, data);
        showToast("Entry Updated Successfully", "success");
    } else {
        createServiceCard(data);
        showToast("Entry Created Successfully", "success");
    }

    closeModal();
}

function clearErrors() {
    document.querySelectorAll(".error").forEach(e => e.remove());
}

function showError(element, message) {
    // Remove old error if exists
    const oldError = element.parentElement.querySelector(".error");
    if (oldError) oldError.remove();

    const error = document.createElement("p");
    error.className = "error";
    error.textContent = message;
    element.insertAdjacentElement("afterend", error);
}

function validateModalFields() {
    clearErrors();
    let isValid = true;

    const location = document.getElementById("location");
    const day = document.getElementById("dayOfWeek");
    const start = document.getElementById("startTime");
    const end = document.getElementById("endTime");

    if (!location.value.trim()) {
        showError(location, "Please select a location");
        isValid = false;
    }

    if (!day.value.trim()) {
        showError(day, "Please select a day");
        isValid = false;
    }

    if (!start.value) {
        showError(start, "Please select start time");
        isValid = false;
    }

    if (!end.value) {
        showError(end, "Please select end time");
        isValid = false;
    }

    if (start.value && end.value && start.value >= end.value) {
        showError(end, "End time must be after start time");
        isValid = false;
    }

    return isValid;
}

function createServiceCard({ location, day, start, end }) {
    const container = document.getElementById("serviceCards");

    const card = document.createElement("div");
    card.className =
        "service-card bg-gray-50 border border-gray-200 rounded-md p-4 w-full md:w-[48%] flex flex-col justify-between shadow-sm";

    card.dataset.location = location;
    card.dataset.day = day;
    card.dataset.start = start;
    card.dataset.end = end;

    card.innerHTML = `
    <div class="text-gray-700 grid grid-cols-2 gap-y-1 text-sm">
      <p class="font-medium text-gray-600">Location:</p>
      <p class="text-gray-800">${location}</p>

      <p class="font-medium text-gray-600">Day of Week:</p>
      <p class="text-gray-800">${day}</p>

      <p class="font-medium text-gray-600">Start Time:</p>
      <p class="text-gray-800">${formatTime(start)}</p>

      <p class="font-medium text-gray-600">End Time:</p>
      <p class="text-gray-800">${formatTime(end)}</p>
    </div>

    <div class="flex justify-end gap-3 mt-3 pt-2 border-t border-gray-200">
      <button onclick="openModal(this.closest('.service-card'))" class="text-blue-500 hover:text-blue-600 text-sm font-medium">
        Edit
      </button>
      <button onclick="removeCard(this.closest('.service-card'))" class="text-red-500 hover:text-red-600 text-sm font-medium">
        Remove
      </button>
    </div>
  `;

    container.insertBefore(card, document.getElementById("addServiceBtn"));
}

function updateCard(card, { location, day, start, end }) {
    card.dataset.location = location;
    card.dataset.day = day;
    card.dataset.start = start;
    card.dataset.end = end;

    card.innerHTML = `
    <div class="text-gray-700 grid grid-cols-2 gap-y-1 text-sm">
      <p class="font-medium text-gray-600">Location:</p>
      <p class="text-gray-800">${location}</p>

      <p class="font-medium text-gray-600">Day of Week:</p>
      <p class="text-gray-800">${day}</p>

      <p class="font-medium text-gray-600">Start Time:</p>
      <p class="text-gray-800">${formatTime(start)}</p>

      <p class="font-medium text-gray-600">End Time:</p>
      <p class="text-gray-800">${formatTime(end)}</p>
    </div>

    <div class="flex justify-end gap-3 mt-3 pt-2 border-t border-gray-200">
      <button onclick="openModal(this.closest('.service-card'))" class="text-blue-500 hover:text-blue-600 text-sm font-medium">
        Edit
      </button>
      <button onclick="removeCard(this.closest('.service-card'))" class="text-red-500 hover:text-red-600 text-sm font-medium">
        Remove
      </button>
    </div>
  `;
}

function removeCard(card) {
    if (confirm("Are you sure you want to delete this entry?")) {
        card.remove();
    }
}

function formatTime(time) {
    if (!time) return "";
    const [h, m] = time.split(":");
    const hour = (h % 12) || 12;
    const suffix = h >= 12 ? "PM" : "AM";
    return `${hour}:${m} ${suffix}`;
}

function showToast(message, type = "info", duration = 3000) {
    const container = document.getElementById("toast-container");

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span>${message}</span>
      <button onclick="this.parentElement.remove()">×</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = "fadeOut 0.4s forwards";
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

function handleFormSubmit() {
    console.log('===============');
    console.log("Handle Submit")
    console.log('================')

    try {
        showToast("Under Development");
    }
    catch (error) {
        showToast(error?.message || "Error Submitting Form Details", "error");
    }
}