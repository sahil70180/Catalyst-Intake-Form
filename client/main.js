// YOUR JAVASCRIPT CODE FOR INDEX.HTML GOES HERE
document.addEventListener("DOMContentLoaded", startFunction);
const MAX_FILES = 5;
const MAX_SIZE_MB = 20;

const fileFields = ["Diagnostic Report", "IEP", "Insurance Card Front"];

// Initialize Map with empty arrays
const selectedFilesMap = new Map();
fileFields.forEach((field) => {
    selectedFilesMap.set(field, []);
});


async function startFunction() {
    showLoader();
    try {


        // await new Promise((resolve) => setTimeout(resolve, 2000));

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

        $(".js-example-basic-multiple").select2({
            placeholder: "Select a day",
            allowClear: true,
            width: "resolve",
        });

        const startTime = document.getElementById('startTime');
        const endTime = document.getElementById("endTime");

        for (let hour = 0; hour < 24; hour++) {
            for (let minute = 0; minute < 60; minute += 15) {
                const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                const displayTime = formatTimeString(hour, minute);

                const option = document.createElement('option');
                option.value = timeString;
                option.textContent = displayTime;
                startTime.appendChild(option);

                const endTimeOption = document.createElement('option');
                endTimeOption.value = timeString;
                endTimeOption.textContent = displayTime;
                endTime.appendChild(endTimeOption);
            }
        }

        const today = new Date();
        const formattedDate = today.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });

        document.getElementById("currentDate").textContent = formattedDate;
    } catch (err) {
        console.error("Error loading data:", err);
    } finally {
        hideLoader();
    }
}

function formatTimeString(hour, minute) {
    const period = hour >= 12 ? ' PM' : ' AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minute.toString().padStart(2, '0')}${period}`;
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

    // selectedFilesMap.set(input, files);

    const key = input.dataset.field;
    selectedFilesMap.set(key, files);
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

        document.getElementById("location").value = card.dataset.location || "";
        document.getElementById("startTime").value = card.dataset.start || "";
        document.getElementById("endTime").value = card.dataset.end || "";

        const selectedDays = card.dataset.day
            ? card.dataset.day.split(",").map(d => d.trim())
            : [];
        $("#dayOfWeek").val(selectedDays).trigger("change");
    } else {
        editCard = null;
        title.textContent = "Add Service Location";
        clearForm();
        $("#dayOfWeek").val([]).trigger("change");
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

    const daySelect = document.getElementById("dayOfWeek");
    const selectedDays = Array.from(daySelect.selectedOptions).map(o => o.value);

    const data = {
        location: document.getElementById("location").value.trim(),
        day: selectedDays,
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
    document.querySelectorAll(".error-border").forEach(el => el.classList.remove("error-border"));
}

function showError(element, message) {
    // Remove old error if exists

    const oldError = element.nextElementSibling;
    if (oldError && oldError.classList.contains("error")) oldError.remove();

    const error = document.createElement("p");
    error.className = "error";
    error.textContent = message;
    error.style.color = "red";
    error.style.fontSize = "13px";
    error.style.marginTop = "4px";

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

        const select2Container = document.querySelector('.select2-container');
        if (select2Container) {
            showError(select2Container, "Please select a day");
        } else {
            showError(day, "Please select a day");
        }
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
    card.dataset.day = Array.isArray(day) ? day.join(", ") : day;
    card.dataset.start = start;
    card.dataset.end = end;

    card.innerHTML = `
    <div class="text-gray-700 grid grid-cols-2 gap-y-1 text-sm">
      <p class="font-medium text-gray-600">Location:</p>
      <p class="text-gray-800">${location}</p>

      <p class="font-medium text-gray-600">Day of Week:</p>
      
       <p class="text-gray-800">${Array.isArray(day) ? day.join(", ") : day || "-"}</p>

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
    card.dataset.day = Array.isArray(day) ? day.join(", ") : day;
    card.dataset.start = start;
    card.dataset.end = end;

    card.innerHTML = `
    <div class="text-gray-700 grid grid-cols-2 gap-y-1 text-sm">
      <p class="font-medium text-gray-600">Location:</p>
      <p class="text-gray-800">${location}</p>

      <p class="font-medium text-gray-600">Day of Week:</p>
      <p class="text-gray-800">${Array.isArray(day) ? day.join(", ") : day || "-"}</p>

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

async function getAllServiceCardsData() {
    const cards = document.querySelectorAll(".service-card");
    const data = [];

    cards.forEach(card => {
        data.push({
            location: card.dataset.location || "",
            day: card.dataset.day ? card.dataset.day.split(",").map(d => d.trim()) : [],
            start: card.dataset.start || "",
            end: card.dataset.end || ""
        });
    });

    return data;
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

function validateForm() {
    let isValid = true;
    const fields = [
        { id: "child_full_name", message: "Child Name is required" },
        { id: "DOB", message: "Date of Birth is required" },
        // { id: "parent_1_name", message: "Name is required" },
        // { id: "parent_1_relation", message: "Relation is required" },
        // { id: "parent_1_phone", message: "Parent Phone is required" },
        { id: "parent_1_email", message: "Parent Email is required" },
        // { id: "insurance_plan", message: "Insurance Plan is required" },
        // { id: "subscriber_name", message: "Subscriber Name is required" },
        // { id: "subscriber_dob", message: "Subscriber DOB is required" },
        // { id: "policy_number", message: "Policy Number Name is required" },
        // { id: "group_number", message: "Ground Number is required" },
    ];

    clearErrors();

    fields.forEach(field => {
        const input = document.getElementById(field.id);
        if (!input || input.value.trim() === "") {
            showError(input, field.message);
            isValid = false;
        }
        else if (field.id.includes("email")) {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(input.value.trim())) {
                showError(input, "Please enter a valid email address");
                isValid = false;
            }
        }
    });

    const genderInputs = document.querySelectorAll('input[name="gender"]');
    const genderSelected = Array.from(genderInputs).some(input => input.checked);

    if (!genderSelected) {
        const genderContainer = genderInputs[0].closest("div");
        showError(genderContainer, "Please select a gender");
        isValid = false;
    }

    const inputs = document.querySelectorAll(".required-file_input");

    inputs.forEach(input => {
        const files = Array.from(input.files);

        if (files.length == 0) {
            const errorMessage = input.nextElementSibling?.nextElementSibling;
            showFileError(errorMessage, `Please Upload file for ${input.dataset.field}`);
            isValid = false;
            return;
        }
    });


    const acknowledgement = document.getElementById("acknowledgement");
    const ackError = document.getElementById("acknowledgement-error");

    ackError.classList.add("hidden");
    ackError.textContent = "";

    if (!acknowledgement.checked) {
        ackError.textContent = "You must confirm that the information is accurate";
        ackError.classList.remove("hidden");
        isValid = false;
    }

    if (window.signaturePad) {
        if (window.signaturePad.isEmpty()) {
            showError(document.getElementById("signature-pad"), "Signature is required");
            isValid = false;
        }
    }
    return isValid;
}

function convertDateFormat(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function handleFormSubmit() {

    // const isValidForm = validateForm();

    // if (!isValidForm) {
    //     showToast("Please resolve form errors", "error")
    //     return;
    // }


    const service_locations = await getAllServiceCardsData();

    // Prepare Data

    const child_Name = document.getElementById("child_full_name")?.value.trim() || "";
    const DOB = document.getElementById("DOB")?.value.trim() || "";
    const gender = document.querySelector('input[name="gender"]:checked')?.value || "";

    const childDetails = {
        child_Name,
        DOB,
        gender
    }
    // Address
    const address_line_1 = document.getElementById("address_line_1")?.value.trim() || "";
    const address_line_2 = document.getElementById("address_line_2")?.value.trim() || "";
    const city = document.getElementById("city")?.value.trim() || "";
    const state = document.getElementById("state")?.value.trim() || "";
    const postal_code = document.getElementById("postal_code")?.value.trim() || "";
    const country = document.getElementById("country")?.value.trim() || "";

    const address_Details = {
        address_line_1,
        address_line_2,
        city,
        state,
        postal_code,
        country
    }



    // Primary Parent
    const parent_1_name = document.getElementById("parent_1_name")?.value.trim() || "";
    const parent_1_relation = document.getElementById("parent_1_relation")?.value.trim() || "";
    const parent_1_phone = document.getElementById("parent_1_phone")?.value.trim() || "";
    const parent_1_email = document.getElementById("parent_1_email")?.value.trim() || "";

    const primary_parent = {
        parent_1_name,
        parent_1_relation,
        parent_1_phone,
        parent_1_email
    }

    // Secondary Parent
    const parent_2_name = document.getElementById("parent_2_name")?.value.trim() || "";
    const parent_2_relation = document.getElementById("parent_2_relation")?.value.trim() || "";
    const parent_2_phone = document.getElementById("parent_2_phone")?.value.trim() || "";
    const parent_2_email = document.getElementById("parent_2_email")?.value.trim() || "";

    const secondary_parent = {
        parent_2_name,
        parent_2_relation,
        parent_2_phone,
        parent_2_email
    }

    // Primary Insurance
    const plan = document.getElementById("insurance_plan")?.value.trim() || ""
    const subscriber_name = document.getElementById("subscriber_name")?.value.trim() || ""
    const subscriber_dob = document.getElementById("subscriber_dob")?.value.trim() || ""
    const policy_number = document.getElementById("policy_number")?.value.trim() || ""
    const group_number = document.getElementById("group_number")?.value.trim() || ""

    const primary_insurance = {
        plan,
        subscriber_name,
        subscriber_dob,
        policy_number,
        group_number
    }
    // Secondary Insurance 
    const secondary_insurance_plan = document.getElementById("secondary_insurance_plan")?.value.trim() || ""
    const secondary_subscriber_name = document.getElementById("secondary_subscriber_name")?.value.trim() || ""
    const secondary_dob = document.getElementById("secondary_dob")?.value.trim() || ""
    const secondary_group_number = document.getElementById("secondary_group_number")?.value.trim() || ""
    const secondary_policy_number = document.getElementById("secondary_policy_number")?.value.trim() || ""

    const secondary_insurance = {
        secondary_insurance_plan,
        secondary_subscriber_name,
        secondary_dob,
        secondary_group_number,
        secondary_policy_number
    }
    // secondary_insurance checked_Details
    const secondary_insurance_value = document.querySelector('input[name="secondary_insurance"]:checked')?.value || "";
    const secondary_parent_value = document.querySelector('input[name="parent_guardian_2"]:checked')?.value || "";

    let isSecondary_Insurance = false;
    let isSecondary_Parent = false;
    if (secondary_insurance_value == "on") {
        isSecondary_Insurance = true;
    }
    if (secondary_parent_value == "on") {
        isSecondary_Parent = true;
    }

    // Acknowledgement and Lead source
    const acknowledgement = document.getElementById("acknowledgement");
    const lead_source = document.getElementById("lead_source")?.value.trim() || ""
    const dateString = document.getElementById("currentDate")?.textContent.trim() || "";

    let formattedDate = "";
    if (dateString) {
        formattedDate = convertDateFormat(dateString);
    }
    const url = "/server/backend/upload-files";

    const formData = {};
    for (const [key, files] of selectedFilesMap.entries()) {
        const base64Files = [];
        for (const file of files) {
            const base64 = await readFileAsBase64(file);
            base64Files.push({
                name: file.name,
                type: file.type,
                data: base64
            });
        }
        formData[key] = base64Files;
    }

    if (window.signaturePad && !window.signaturePad.isEmpty()) {
        const signatureDataURL = window.signaturePad.toDataURL();
        const signatureFile = {
            name: "signature.png",
            type: "image/png",
            data: signatureDataURL
        };

        formData.Signature = [signatureFile];
    } else {
        formData.Signature = [];
    }

    const finalBody = {
        child_Details: {
            ...childDetails
        },
        address: { ...address_Details },
        primary_parent: {
            ...primary_parent
        },
        primary_insurance: {
            ...primary_insurance
        },
        isSecondary_Insurance: isSecondary_Insurance,
        isSecondary_Parent: isSecondary_Parent,
        service_locations: service_locations,
        lead_source: lead_source,
        acknowledgement: acknowledgement.checked,
        all_files: formData,
        signature_Date: formattedDate
    };

    if (isSecondary_Insurance) {
        finalBody.secondary_insurance = {
            ...secondary_insurance
        }
    }
    if (isSecondary_Parent) {
        finalBody.secondary_parent = {
            ...secondary_parent
        }
    }
    console.log("Data to send:", finalBody);
    return;

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });

        const result = await response.json();
        console.log("✅ Upload successful:", result);

        // Example: extracting file IDs from response
        // const uploadedFiles = result.data?.map(f => ({
        //     id: f.details.id,
        //     name: f.details.name,
        // })) || [];

        // console.log("Uploaded Files:", uploadedFiles);
        // return uploadedFiles;

    } catch (error) {
        console.error("❌ Error uploading files:", error);
    }



    // console.log('===============');
    // console.log("secondary Insurance", isSecondary_Insurance)
    // console.log("Gender", gender)
    // console.log("Secondary Parent", isSecondary_Parent);
    // console.log('================')

    // const formData = new FormData();

    // Child
    // formData.append("child_name", child_Name);
    // formData.append("dob", DOB);
    // formData.append("gender", gender);

    // // Primary Parent
    // formData.append("parent_1_name", parent_1_name);
    // formData.append("parent_1_relation", parent_1_relation);
    // formData.append("parent_1_phone", parent_1_phone);
    // formData.append("parent_1_email", parent_1_email);

    // // Secondary Parent
    // formData.append("is_secondary_parent", isSecondary_Parent);
    // formData.append("parent_2_name", parent_2_name);
    // formData.append("parent_2_relation", parent_2_relation);
    // formData.append("parent_2_phone", parent_2_phone);
    // formData.append("parent_2_email", parent_2_email);

    // // Primary Insurance
    // formData.append("insurance_plan", plan);
    // formData.append("subscriber_name", subscriber_name);
    // formData.append("subscriber_dob", subscriber_dob);
    // formData.append("policy_number", policy_number);
    // formData.append("group_number", group_number);

    // // Secondary Insurance
    // formData.append("is_secondary_insurance", isSecondary_Insurance);
    // formData.append("secondary_insurance_plan", secondary_insurance_plan);
    // formData.append("secondary_subscriber_name", secondary_subscriber_name);
    // formData.append("secondary_dob", secondary_dob);
    // formData.append("secondary_policy_number", secondary_policy_number);
    // formData.append("secondary_group_number", secondary_group_number);

    // // 🧾 Service Cards (if available)
    // const services = getAllServiceCardsData();
    // formData.append("services", JSON.stringify(services));

    // // ✅ Acknowledgement
    // formData.append("acknowledgement", document.getElementById("achnowledgement")?.checked || false);

    // // ✍️ Signature (as file blob)
    // if (window.signaturePad && !window.signaturePad.isEmpty()) {
    //     const signatureDataURL = window.signaturePad.toDataURL("image/png");
    //     const blob = await (await fetch(signatureDataURL)).blob();
    //     formData.append("signature", blob, "signature.png");
    // }

    // // 📎 Files (attach all selected files)
    // const fileInputs = document.querySelectorAll(".file-input");
    // fileInputs.forEach(input => {
    //     const fieldName = input.dataset.field || input.name || "file";
    //     Array.from(input.files).forEach((file, index) => {
    //         formData.append(`${fieldName}_${index + 1}`, file);
    //     });
    // });

    // for (const [key, value] of formData.entries()) {
    //     console.log(key, value);
    // }


    return;





    try {
        showToast("Under Development");
    }
    catch (error) {
        showToast(error?.message || "Error Submitting Form Details", "error");
    }
}

function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
    });
}
