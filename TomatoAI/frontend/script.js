// ==========================================
// TOMATO DISEASE DETECTION - JAVASCRIPT
// EfficientNetB0 + FastAPI
// ==========================================

// Alamat API FastAPI
const API_URL = "http://127.0.0.1:8000/predict";

// Mengambil elemen HTML
const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const chooseButton = document.getElementById("chooseButton");

const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const previewContainer = document.getElementById("previewContainer");
const imagePreview = document.getElementById("imagePreview");
const fileName = document.getElementById("fileName");

const predictButton = document.getElementById("predictButton");
const buttonText = document.getElementById("buttonText");

const loading = document.getElementById("loading");
const resultSection = document.getElementById("resultSection");
const errorMessage = document.getElementById("errorMessage");

const predictionName = document.getElementById("predictionName");
const confidenceValue = document.getElementById("confidenceValue");
const confidenceBar = document.getElementById("confidenceBar");
const resultDescription = document.getElementById("resultDescription");
const resultIcon = document.getElementById("resultIcon");

const probabilityChart = document.getElementById("probabilityChart");
const removeButton = document.getElementById("removeButton");
const resetButton = document.getElementById("resetButton");

// ==========================================
// INFORMASI 11 KELAS PENYAKIT
// ==========================================

const diseaseInfo = {
    "Bacterial_spot": {
        name: "Bacterial Spot",
        description: "Penyakit bercak bakteri yang dapat menyebabkan munculnya bercak kecil pada daun tanaman tomat."
    },

    "Early_blight": {
        name: "Early Blight",
        description: "Penyakit hawar awal yang umumnya ditandai dengan bercak cokelat melingkar pada daun."
    },

    "Late_blight": {
        name: "Late Blight",
        description: "Penyakit hawar daun yang dapat menyebabkan kerusakan jaringan daun dan penyebaran penyakit dengan cepat."
    },

    "Leaf_Mold": {
        name: "Leaf Mold",
        description: "Penyakit jamur pada daun yang sering ditandai perubahan warna dan pertumbuhan jamur pada bagian bawah daun."
    },

    "Septoria_leaf_spot": {
        name: "Septoria Leaf Spot",
        description: "Penyakit bercak daun Septoria yang ditandai bintik-bintik kecil dengan bagian tengah berwarna terang."
    },

    "Spider mites Two-spotted_spider_mite": {
        name: "Spider Mites",
        description: "Serangan tungau laba-laba yang dapat menyebabkan daun berbintik, berubah warna, dan mengalami kerusakan."
    },

    "Target_Spot": {
        name: "Target Spot",
        description: "Penyakit bercak target yang dapat menimbulkan bercak cokelat dengan pola menyerupai lingkaran."
    },

    "Tomato_Yellow_Leaf_Curl_Virus": {
        name: "Tomato Yellow Leaf Curl Virus",
        description: "Penyakit virus yang dapat menyebabkan daun menguning, menggulung, dan pertumbuhan tanaman terganggu."
    },

    "Tomato_mosaic_virus": {
        name: "Tomato Mosaic Virus",
        description: "Penyakit virus mosaik yang dapat menyebabkan pola warna tidak merata pada daun."
    },

    "healthy": {
        name: "Healthy",
        description: "Model mengklasifikasikan gambar ini sebagai daun tomat sehat berdasarkan pola yang dipelajari."
    },

    "powdery_mildew": {
        name: "Powdery Mildew",
        description: "Penyakit embun tepung yang umumnya ditandai lapisan putih menyerupai tepung pada permukaan daun."
    }
};

let selectedFile = null;


// ==========================================
// MEMILIH GAMBAR
// ==========================================

chooseButton.addEventListener("click", (event) => {
    event.stopPropagation();
    fileInput.click();
});

uploadPlaceholder.addEventListener("click", (event) => {
    if (event.target !== chooseButton) {
        fileInput.click();
    }
});

fileInput.addEventListener("change", (event) => {
    const file = event.target.files[0];

    if (file) {
        handleFile(file);
    }
});


// ==========================================
// DRAG AND DROP GAMBAR
// ==========================================

uploadArea.addEventListener("dragover", (event) => {
    event.preventDefault();
    uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", (event) => {
    event.preventDefault();

    uploadArea.classList.remove("dragover");

    const file = event.dataTransfer.files[0];

    if (file) {
        handleFile(file);
    }
});


// ==========================================
// MEMPROSES GAMBAR
// ==========================================

function handleFile(file) {

    errorMessage.classList.add("hidden");

    if (!file.type.startsWith("image/")) {
        showError("File harus berupa gambar.");
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showError("Ukuran gambar maksimal 10 MB.");
        return;
    }

    selectedFile = file;

    const reader = new FileReader();

    reader.onload = function (event) {

        imagePreview.src = event.target.result;

        fileName.textContent = file.name;

        uploadPlaceholder.classList.add("hidden");
        previewContainer.classList.remove("hidden");

        predictButton.disabled = false;

        resultSection.classList.add("hidden");
        errorMessage.classList.add("hidden");
    };

    reader.onerror = function () {
        showError("Gagal membaca gambar.");
    };

    reader.readAsDataURL(file);
}


// ==========================================
// MENGIRIM GAMBAR KE FASTAPI
// ==========================================

predictButton.addEventListener("click", async () => {

    if (!selectedFile) {
        showError("Silakan pilih gambar terlebih dahulu.");
        return;
    }

    const formData = new FormData();

    formData.append("file", selectedFile);

    loading.classList.remove("hidden");
    resultSection.classList.add("hidden");
    errorMessage.classList.add("hidden");

    predictButton.disabled = true;

    buttonText.textContent = "Sedang Menganalisis...";

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Gagal melakukan prediksi."
            );
        }

        if (!data.success || !data.result) {
            throw new Error("Respons prediksi tidak valid.");
        }

        displayResult(data.result);

    } catch (error) {

        console.error("Prediction Error:", error);

        showError(
            error.message || "Tidak dapat terhubung ke server AI."
        );

    } finally {

        loading.classList.add("hidden");

        predictButton.disabled = false;

        buttonText.textContent = "🔍 Mulai Deteksi Penyakit";
    }
});


// ==========================================
// MENAMPILKAN HASIL PREDIKSI
// ==========================================

function displayResult(result) {

    const predictedClass = result.prediction;
    const confidence = Number(result.confidence);

    if (!Number.isFinite(confidence)) {
        showError("Nilai confidence tidak valid.");
        return;
    }

    const info = diseaseInfo[predictedClass] || {
        name: predictedClass,
        description: "Model berhasil mengklasifikasikan gambar berdasarkan kategori yang tersedia."
    };

    // Nama penyakit
    predictionName.textContent = info.name;

    // Confidence
    confidenceValue.textContent = confidence.toFixed(2) + "%";

    confidenceBar.style.width =
        Math.max(0, Math.min(100, confidence)) + "%";

    // Deskripsi penyakit
    resultDescription.textContent = info.description;

    // Ikon hasil
    resultIcon.textContent =
        predictedClass === "healthy" ? "🌿" : "🍂";

    // Grafik probabilitas
    renderProbabilityChart(result.all_probabilities);

    // Tampilkan hasil
    resultSection.classList.remove("hidden");

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


// ==========================================
// MEMBUAT GRAFIK PROBABILITAS 11 KELAS
// ==========================================

function renderProbabilityChart(probabilities) {

    probabilityChart.innerHTML = "";

    if (!Array.isArray(probabilities) || probabilities.length !== 11) {

        showError(
            "Data probabilitas 11 kelas tidak lengkap. Periksa backend."
        );

        return;
    }

    probabilities.forEach((item, index) => {

        const probability = Number(item.probability);

        if (!Number.isFinite(probability)) {
            return;
        }

        const percentage = Math.max(
            0,
            Math.min(100, probability)
        );

        // Baris grafik
        const row = document.createElement("div");

        row.className = "probability-item";

        // Informasi nama dan persentase
        const info = document.createElement("div");

        info.className = "probability-info";

        const name = document.createElement("span");

        name.className = "probability-name";

        name.textContent = item.class_name.replaceAll("_", " ");

        const value = document.createElement("span");

        value.className = "probability-value";

        value.textContent = percentage.toFixed(4) + "%";

        info.appendChild(name);
        info.appendChild(value);

        // Background grafik
        const track = document.createElement("div");

        track.className = "probability-track";

        // Bar grafik
        const fill = document.createElement("div");

        fill.className = "probability-fill";

        // Warna khusus untuk prediksi tertinggi
        if (index === 0) {
            fill.classList.add("top-result");
        }

        fill.style.width = percentage + "%";

        track.appendChild(fill);

        row.appendChild(info);
        row.appendChild(track);

        probabilityChart.appendChild(row);
    });
}


// ==========================================
// MENAMPILKAN PESAN ERROR
// ==========================================

function showError(message) {

    errorMessage.textContent = message;

    errorMessage.classList.remove("hidden");

}


// ==========================================
// MENGHAPUS GAMBAR
// ==========================================

removeButton.addEventListener("click", resetApp);


// ==========================================
// RESET APLIKASI
// ==========================================

resetButton.addEventListener("click", resetApp);

function resetApp() {

    selectedFile = null;

    fileInput.value = "";

    imagePreview.src = "";

    fileName.textContent = "";

    uploadPlaceholder.classList.remove("hidden");

    previewContainer.classList.add("hidden");

    resultSection.classList.add("hidden");

    errorMessage.classList.add("hidden");

    predictButton.disabled = true;

    buttonText.textContent = "🔍 Mulai Deteksi Penyakit";

    confidenceBar.style.width = "0%";

    probabilityChart.innerHTML = "";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

console.log("Tomato Disease Detection JavaScript berhasil dimuat.");