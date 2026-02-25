import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, updateDoc, doc, orderBy, query, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCoeYwvg26P2GVagJXRkuJbPfEJNo8vdgA",
  authDomain: "mtsn-43jkt.firebaseapp.com",
  projectId: "mtsn-43jkt",
  storageBucket: "mtsn-43jkt.firebasestorage.app",
  messagingSenderId: "883935039805",
  appId: "1:883935039805:web:51ee0227010ac9af2cb554"
};

const CLOUDINARY_CLOUD_NAME = "dxhchriwx"; 
const CLOUDINARY_UPLOAD_PRESET = "web-mtsn43jkt"; 

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const loginSection = document.getElementById('login-section');
const adminLayout = document.getElementById('admin-layout');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const btnLogout = document.getElementById('btn-logout');

const panelList = document.getElementById('panel-list');
const panelForm = document.getElementById('panel-form');
const panelLinks = document.getElementById('panel-links');
const panelBanner = document.getElementById('panel-banner');
const panelStats = document.getElementById('panel-stats'); // PANEL STATISTIK
const pageTitle = document.getElementById('page-title');
const btnAddNew = document.getElementById('btn-add-new');

const newsForm = document.getElementById('news-form');
const newsTableBody = document.getElementById('news-table-body');
const btnSave = document.getElementById('btn-save-news');
const btnCancelEdit = document.getElementById('btn-cancel-edit');
const newsIdInput = document.getElementById('news-id');
const fileInput = document.getElementById('news-image-file');
const hiddenUrlInput = document.getElementById('news-image-url-hidden');
const imageInfoText = document.getElementById('image-info-text');
const imageSizeSelect = document.getElementById('news-image-size');
const textLayoutSelect = document.getElementById('news-text-layout');
const youtubeInput = document.getElementById('news-youtube');
const categoryInput = document.getElementById('news-category'); 
const categoryDisplay = document.getElementById('news-category-display');

const linksForm = document.getElementById('links-form');
const inputEassessment = document.getElementById('link-eassessment');
const inputRdm = document.getElementById('link-rdm');
const btnSaveLinks = document.getElementById('btn-save-links');

const bannerForm = document.getElementById('banner-form');
const inputBannerTitle = document.getElementById('banner-title');
const inputBannerSubtitle = document.getElementById('banner-subtitle');
const btnSaveBanner = document.getElementById('btn-save-banner');

// ELEMEN FORM STATISTIK
const statsForm = document.getElementById('stats-form');
const inputSiswa = document.getElementById('input-siswa');
const inputGuru = document.getElementById('input-guru');
const inputEkskul = document.getElementById('input-ekskul');
const inputAkreditasi = document.getElementById('input-akreditasi');
const btnSaveStats = document.getElementById('btn-save-stats');

let currentCategory = "Berita";
let currentCategoryLabel = "Berita & Pengumuman";

function imageHandler() {
    const input = document.createElement('input'); input.setAttribute('type', 'file'); input.setAttribute('accept', 'image/*'); input.click();
    input.onchange = async () => {
        const file = input.files[0];
        if (file) {
            const range = quill.getSelection(true);
            quill.insertText(range.index, '⏳ Mengupload gambar...', 'user');
            const formData = new FormData(); formData.append("file", file); formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
            try {
                const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: formData });
                const result = await response.json();
                if (response.ok) {
                    quill.deleteText(range.index, 23); quill.insertEmbed(range.index, 'image', result.secure_url, 'user'); quill.setSelection(range.index + 1);
                } else { quill.deleteText(range.index, 23); alert('Gagal upload gambar.'); }
            } catch (e) { quill.deleteText(range.index, 23); alert('Error koneksi.'); }
        }
    };
}

var quill = new Quill('#editor-container', {
    theme: 'snow', placeholder: 'Ketik isi konten selengkapnya di sini...',
    modules: { toolbar: { container: [ [{ 'header': [1, 2, 3, false] }], ['bold', 'italic', 'underline'], [{ 'list': 'ordered'}, { 'list': 'bullet' }], ['blockquote', 'link', 'image'], ['clean'] ], handlers: { image: imageHandler } } }
});

fileInput.addEventListener('change', (e) => {
    const count = e.target.files.length;
    if(count > 1) { imageInfoText.textContent = `${count} gambar dipilih.`; imageInfoText.style.color = "#F2A900"; } 
    else if(count === 1) { imageInfoText.textContent = `1 gambar dipilih.`; imageInfoText.style.color = "#006633"; } 
    else { imageInfoText.textContent = ""; }
});

function switchPanel(panelName) {
    panelList.classList.add('hidden'); panelForm.classList.add('hidden');
    panelLinks.classList.add('hidden'); panelBanner.classList.add('hidden');
    panelStats.classList.add('hidden'); btnAddNew.style.display = 'none';

    if (panelName === 'list') { panelList.classList.remove('hidden'); btnAddNew.style.display = 'inline-block'; pageTitle.textContent = `Kelola: ${currentCategoryLabel}`; loadNews(); } 
    else if (panelName === 'write') { panelForm.classList.remove('hidden'); categoryInput.value = currentCategory; categoryDisplay.value = currentCategoryLabel; }
    else if (panelName === 'links') { panelLinks.classList.remove('hidden'); pageTitle.textContent = `Kelola: Link Aplikasi`; loadExternalLinksData(); }
    else if (panelName === 'banner') { panelBanner.classList.remove('hidden'); pageTitle.textContent = `Kelola: Teks Banner`; loadBannerData(); }
    else if (panelName === 'stats') { panelStats.classList.remove('hidden'); pageTitle.textContent = `Kelola: Statistik Sekolah`; loadStatsData(); } // PANnggil fungsi statistik
}

document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
        document.querySelectorAll('.menu-item').forEach(li => li.classList.remove('active'));
        const clickedItem = e.currentTarget; clickedItem.classList.add('active');
        currentCategory = clickedItem.getAttribute('data-category');
        currentCategoryLabel = clickedItem.textContent.trim().split(' ').slice(1).join(' ');

        if (currentCategory === "Links") { switchPanel('links'); } 
        else if (currentCategory === "Banner") { switchPanel('banner'); } 
        else if (currentCategory === "Stats") { switchPanel('stats'); } // Menu Statistik diklik
        else { resetFormToDefault(); switchPanel('list'); }
    });
});

btnAddNew.addEventListener('click', () => { resetFormToDefault(); pageTitle.textContent = `Tulis Baru: ${currentCategoryLabel}`; switchPanel('write'); });

onAuthStateChanged(auth, (user) => {
    if (user) {
        loginSection.classList.add('hidden'); adminLayout.classList.remove('hidden');
        const editId = new URLSearchParams(window.location.search).get('edit');
        if (editId) {
            pageTitle.textContent = "Memuat data..."; btnAddNew.style.display = 'none';
            getDoc(doc(db, "berita", editId)).then(docSnap => { if (docSnap.exists()) { fillEditForm(docSnap.id, docSnap.data()); window.history.replaceState({}, document.title, window.location.pathname); } else { switchPanel('list'); } }).catch(() => switchPanel('list'));
        } else { switchPanel('list'); }
    } else { loginSection.classList.remove('hidden'); adminLayout.classList.add('hidden'); }
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); signInWithEmailAndPassword(auth, document.getElementById('admin-email').value, document.getElementById('admin-password').value).then(() => { loginError.style.display = 'none'; loginForm.reset(); }).catch(() => { loginError.style.display = 'block'; });
});
btnLogout.addEventListener('click', () => { signOut(auth); });

newsForm.addEventListener('submit', async (e) => {
    e.preventDefault(); const richTextContent = quill.root.innerHTML;
    if (quill.getText().trim().length === 0 && !richTextContent.includes('<img')) { alert("Isi tidak boleh kosong!"); return; }
    const editId = newsIdInput.value; const files = fileInput.files; let finalImageUrls = [];
    try { finalImageUrls = JSON.parse(hiddenUrlInput.value || "[]"); } catch(err) { if(hiddenUrlInput.value) finalImageUrls = [hiddenUrlInput.value]; }
    btnSave.disabled = true;

    try {
        if (files.length > 0) {
            finalImageUrls = []; 
            for (let i = 0; i < files.length; i++) {
                btnSave.textContent = `Mengupload Gambar ${i + 1}...`;
                const formData = new FormData(); formData.append("file", files[i]); formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
                const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: formData });
                const result = await response.json();
                if (response.ok) { finalImageUrls.push(result.secure_url); } else { throw new Error(`Gagal upload`); }
            }
        }
        if (finalImageUrls.length === 0 && !youtubeInput.value && !editId) { finalImageUrls = ["https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"]; }

        const newsData = { judul: document.getElementById('news-title').value, tanggal: document.getElementById('news-date').value, kategori: categoryInput.value, gambar: finalImageUrls, youtube: youtubeInput.value, ukuran: imageSizeSelect.value, layout: textLayoutSelect.value, konten: richTextContent, updatedAt: new Date() };
        btnSave.textContent = 'Menyimpan...';

        if (editId) { await updateDoc(doc(db, "berita", editId), newsData); alert("Konten diperbarui!"); } 
        else { newsData.createdAt = new Date(); await addDoc(collection(db, "berita"), newsData); alert("Konten dipublikasikan!"); }
        resetFormToDefault(); switchPanel('list'); 
    } catch (e) { alert("Error: " + e.message); } finally { btnSave.disabled = false; btnSave.textContent = 'Publikasikan Konten'; }
});

function resetFormToDefault() {
    newsForm.reset(); quill.root.innerHTML = ""; newsIdInput.value = ""; hiddenUrlInput.value = "[]"; youtubeInput.value = ""; imageInfoText.textContent = ""; imageSizeSelect.value = "sedang"; textLayoutSelect.value = "1"; categoryInput.value = currentCategory; categoryDisplay.value = currentCategoryLabel; btnSave.textContent = "Publikasikan Konten"; btnCancelEdit.style.display = "none";
}
btnCancelEdit.addEventListener('click', () => { resetFormToDefault(); switchPanel('list'); });

async function loadNews() {
    newsTableBody.innerHTML = '<tr><td colspan="3" style="text-align: center;">Memuat data...</td></tr>';
    try {
        const q = query(collection(db, "berita"), orderBy("tanggal", "desc"));
        const querySnapshot = await getDocs(q); newsTableBody.innerHTML = ''; let hasData = false;
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data(); if ((data.kategori || 'Berita') !== currentCategory) return;
            hasData = true; const docId = docSnap.id; const tr = document.createElement('tr');
            const tdDate = document.createElement('td'); tdDate.textContent = data.tanggal;
            const tdTitle = document.createElement('td'); const badge = `<span style="background:#e6f0eb; color:var(--primary-color); padding:3px 8px; border-radius:4px; font-size:0.8em; margin-right:8px; font-weight:bold;">${data.kategori || 'Berita'}</span>`; tdTitle.innerHTML = badge + (data.youtube ? `🎥 ` : ``) + data.judul;
            const tdAction = document.createElement('td'); tdAction.className = "action-buttons";
            const btnEdit = document.createElement('button'); btnEdit.textContent = 'Edit'; btnEdit.className = 'btn-edit'; btnEdit.onclick = () => fillEditForm(docId, data); 
            const btnDelete = document.createElement('button'); btnDelete.textContent = 'Hapus'; btnDelete.className = 'btn-delete'; btnDelete.onclick = () => deleteNews(docId);
            tdAction.appendChild(btnEdit); tdAction.appendChild(btnDelete);
            tr.appendChild(tdDate); tr.appendChild(tdTitle); tr.appendChild(tdAction); newsTableBody.appendChild(tr);
        });
        if (!hasData) { newsTableBody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 30px;">Belum ada konten untuk halaman ini.</td></tr>`; }
    } catch (e) { console.error(e); }
}

function fillEditForm(docId, data) {
    currentCategory = data.kategori || 'Berita';
    document.querySelectorAll('.menu-item').forEach(li => { if(li.getAttribute('data-category') === currentCategory) { li.classList.add('active'); currentCategoryLabel = li.textContent.trim().split(' ').slice(1).join(' '); } else { li.classList.remove('active'); } });
    switchPanel('write'); pageTitle.textContent = `Edit Konten: ${currentCategoryLabel}`;
    newsIdInput.value = docId; document.getElementById('news-title').value = data.judul; document.getElementById('news-date').value = data.tanggal; categoryInput.value = currentCategory; categoryDisplay.value = currentCategoryLabel; youtubeInput.value = data.youtube || ""; quill.root.innerHTML = data.konten;
    let urls = Array.isArray(data.gambar) ? data.gambar : [data.gambar]; hiddenUrlInput.value = JSON.stringify(urls); imageSizeSelect.value = data.ukuran || "sedang"; textLayoutSelect.value = data.layout || "1"; 
    if (urls.length > 0 && urls[0] !== "") { imageInfoText.textContent = `✓ ${urls.length} Foto tersimpan.`; } else { imageInfoText.textContent = ""; } btnSave.textContent = "Update Konten"; btnCancelEdit.style.display = "inline-block";
}
async function deleteNews(docId) { if (confirm("Yakin ingin menghapus?")) { try { await deleteDoc(doc(db, "berita", docId)); loadNews(); } catch (e) { alert("Gagal menghapus."); } } }

// LOGIKA LINK
async function loadExternalLinksData() { try { const docSnap = await getDoc(doc(db, "settings", "links")); if (docSnap.exists()) { const data = docSnap.data(); inputEassessment.value = data.eassessment || ""; inputRdm.value = data.rdm || ""; } } catch (e) { } }
linksForm.addEventListener('submit', async (e) => { e.preventDefault(); btnSaveLinks.textContent = "Menyimpan..."; btnSaveLinks.disabled = true; try { await setDoc(doc(db, "settings", "links"), { eassessment: inputEassessment.value, rdm: inputRdm.value }, { merge: true }); alert("Link Eksternal berhasil diperbarui!"); } catch (e) { } finally { btnSaveLinks.textContent = "Simpan Tautan"; btnSaveLinks.disabled = false; } });

// LOGIKA BANNER
async function loadBannerData() { try { const docSnap = await getDoc(doc(db, "settings", "banner")); if (docSnap.exists()) { const data = docSnap.data(); inputBannerTitle.value = data.title || ""; inputBannerSubtitle.value = data.subtitle || ""; } } catch (e) { } }
bannerForm.addEventListener('submit', async (e) => { e.preventDefault(); btnSaveBanner.textContent = "Menyimpan..."; btnSaveBanner.disabled = true; try { await setDoc(doc(db, "settings", "banner"), { title: inputBannerTitle.value, subtitle: inputBannerSubtitle.value }, { merge: true }); alert("Teks Banner berhasil diperbarui!"); } catch (e) { } finally { btnSaveBanner.textContent = "Simpan Teks Banner"; btnSaveBanner.disabled = false; } });

// LOGIKA STATISTIK DINAMIS
async function loadStatsData() {
    try {
        const docSnap = await getDoc(doc(db, "settings", "stats"));
        if (docSnap.exists()) {
            const data = docSnap.data();
            inputSiswa.value = data.siswa || "500+"; 
            inputGuru.value = data.guru || "45";
            inputEkskul.value = data.ekskul || "12";
            inputAkreditasi.value = data.akreditasi || "A";
        }
    } catch (e) { console.error("Gagal memuat statistik:", e); }
}

statsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSaveStats.textContent = "Menyimpan...";
    btnSaveStats.disabled = true;
    try {
        await setDoc(doc(db, "settings", "stats"), {
            siswa: inputSiswa.value,
            guru: inputGuru.value,
            ekskul: inputEkskul.value,
            akreditasi: inputAkreditasi.value
        }, { merge: true });
        alert("Statistik Sekolah berhasil diperbarui!");
    } catch (e) {
        alert("Gagal menyimpan statistik.");
    } finally {
        btnSaveStats.textContent = "Simpan Statistik";
        btnSaveStats.disabled = false;
    }
});