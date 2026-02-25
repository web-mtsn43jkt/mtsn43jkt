import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, where, getDoc, doc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCoeYwvg26P2GVagJXRkuJbPfEJNo8vdgA",
  authDomain: "mtsn-43jkt.firebaseapp.com",
  projectId: "mtsn-43jkt",
  storageBucket: "mtsn-43jkt.firebasestorage.app",
  messagingSenderId: "883935039805",
  appId: "1:883935039805:web:51ee0227010ac9af2cb554"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app); 
window.newsDataMap = {};

function setupModals() {
    if (!document.getElementById('news-lightbox')) {
        const lightbox = document.createElement('div'); lightbox.id = 'news-lightbox';
        lightbox.style.cssText = 'display:none; position:fixed; z-index:99999; left:0; top:0; width:100%; height:100%; background:rgba(0,0,0,0.85); align-items:center; justify-content:center; backdrop-filter:blur(5px);';
        lightbox.innerHTML = `<span style="position:absolute; top:20px; right:30px; color:white; font-size:40px; font-weight:bold; cursor:pointer; z-index:100000;" onclick="closeLightbox()">&times;</span><img id="lightbox-img" style="max-width:90%; max-height:90%; object-fit:contain; border-radius:8px; box-shadow:0 5px 25px rgba(0,0,0,0.5);">`;
        lightbox.addEventListener('click', function(e) { if(e.target === lightbox) closeLightbox(); }); document.body.appendChild(lightbox);
    }
    if (!document.getElementById('article-modal')) {
        const articleModal = document.createElement('div'); articleModal.id = 'article-modal';
        articleModal.style.cssText = 'display:none; position:fixed; z-index:99998; left:0; top:0; width:100%; height:100%; background:rgba(0,0,0,0.6); align-items:center; justify-content:center; backdrop-filter:blur(3px);';
        articleModal.innerHTML = `
            <div style="background:#fff; width:95%; max-width:900px; max-height:90vh; border-radius:12px; display:flex; flex-direction:column; box-shadow:0 10px 30px rgba(0,0,0,0.2); overflow:hidden;">
                <div style="padding: 20px 25px; border-bottom: 1px solid #eee; display:flex; justify-content:space-between; align-items:center; background:#f4f7f6;">
                    <div><h2 id="modal-article-title" style="color:var(--primary-color); margin:0; font-size:1.5rem;">Judul</h2><span id="modal-article-date" style="color:#888; font-size:0.85rem;">Tanggal</span></div>
                    <span style="font-size:30px; cursor:pointer; color:#555; font-weight:bold; margin-left:15px;" onclick="closeArticle()">&times;</span>
                </div>
                <div id="modal-article-body" style="padding: 30px 25px; overflow-y:auto; flex:1; font-size:1.05rem; line-height:1.7; color:#333; text-align: justify;"></div>
            </div>
            <style>
                #modal-article-body img { max-width: 100%; height: auto; border-radius: 8px; margin: 15px 0; display: block; break-inside: avoid; page-break-inside: avoid; }
                #modal-article-body iframe { max-width: 100%; border-radius: 8px; margin: 15px 0; break-inside: avoid; }
                #modal-article-body p, ul, ol { margin-bottom: 15px; break-inside: avoid-column; }
            </style>
        `;
        articleModal.addEventListener('click', function(e) { if(e.target === articleModal) closeArticle(); }); document.body.appendChild(articleModal);
    }
    window.openLightbox = function(url) { document.getElementById('lightbox-img').src = url; document.getElementById('news-lightbox').style.display = 'flex'; document.body.style.overflow = 'hidden'; };
    window.closeLightbox = function() { document.getElementById('news-lightbox').style.display = 'none'; document.getElementById('lightbox-img').src = ''; document.body.style.overflow = 'auto'; };
    window.openArticle = function(docId) {
        const data = window.newsDataMap[docId]; if(!data) return;
        document.getElementById('modal-article-title').innerHTML = data.youtube ? `🎥 ${data.judul}` : data.judul;
        document.getElementById('modal-article-date').innerText = data.tanggal;
        const articleBody = document.getElementById('modal-article-body'); articleBody.innerHTML = data.konten;
        if (data.layout === "2") { articleBody.style.columns = "2 300px"; articleBody.style.columnGap = "40px"; articleBody.style.columnRule = "1px solid #ddd"; } else { articleBody.style.columns = "auto"; articleBody.style.columnGap = "normal"; articleBody.style.columnRule = "none"; }
        document.getElementById('article-modal').style.display = 'flex'; document.body.style.overflow = 'hidden'; 
    };
    window.closeArticle = function() { document.getElementById('article-modal').style.display = 'none'; document.body.style.overflow = 'auto'; };
}

function getYouTubeId(url) {
    if (!url) return null; const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/);
    return (match && match[2].length === 11) ? match[2] : null;
}

// ==========================================
// FUNGSI TARIK DATA DARI DATABASE
// ==========================================
async function loadBannerText() {
    try {
        const docSnap = await getDoc(doc(db, "settings", "banner"));
        if (docSnap.exists()) {
            const data = docSnap.data();
            const titleEl = document.getElementById('hero-title');
            const subtitleEl = document.getElementById('hero-subtitle');
            if (titleEl && data.title) titleEl.textContent = data.title;
            if (subtitleEl && data.subtitle) subtitleEl.textContent = data.subtitle;
        }
    } catch (e) { }
}

async function loadExternalLinks() {
    const btnEass = document.getElementById('btn-app-eassessment');
    const btnRdm = document.getElementById('btn-app-rdm');
    if(btnEass) { btnEass.addEventListener('click', (e) => { if(btnEass.getAttribute('href') === '#') { e.preventDefault(); alert('Link E-Assessment belum diatur.'); } }); }
    if(btnRdm) { btnRdm.addEventListener('click', (e) => { if(btnRdm.getAttribute('href') === '#') { e.preventDefault(); alert('Link RDM belum diatur.'); } }); }
    try {
        const docSnap = await getDoc(doc(db, "settings", "links"));
        if (docSnap.exists()) {
            const data = docSnap.data();
            if (btnEass && data.eassessment) { btnEass.href = data.eassessment; }
            if (btnRdm && data.rdm) { btnRdm.href = data.rdm; }
        }
    } catch (e) { }
}

// FUNGSI BARU: TARIK STATISTIK
async function loadStatistics() {
    try {
        const docSnap = await getDoc(doc(db, "settings", "stats"));
        if (docSnap.exists()) {
            const data = docSnap.data();
            const elSiswa = document.getElementById('stat-siswa');
            const elGuru = document.getElementById('stat-guru');
            const elEkskul = document.getElementById('stat-ekskul');
            const elAkreditasi = document.getElementById('stat-akreditasi');
            
            if (elSiswa && data.siswa) elSiswa.textContent = data.siswa;
            if (elGuru && data.guru) elGuru.textContent = data.guru;
            if (elEkskul && data.ekskul) elEkskul.textContent = data.ekskul;
            if (elAkreditasi && data.akreditasi) elAkreditasi.textContent = data.akreditasi;
        }
    } catch (e) {
        console.error("Gagal menarik data statistik:", e);
    }
}

async function loadPublicNews() {
    const newsGrids = document.querySelectorAll('.news-grid');
    if (newsGrids.length === 0) return;
    newsGrids.forEach(grid => { grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; color: var(--primary-color); font-weight: bold;">Memuat data dari server...</p>'; });
    try {
        const path = window.location.pathname.toLowerCase();
        const isHomePage = path.endsWith('index.html') || path === '/' || path.includes('web43');
        let categoryFilter = "Berita"; 
        if (path.includes('profil')) categoryFilter = "Profil"; else if (path.includes('akademik')) categoryFilter = "Akademik"; else if (path.includes('kesiswaan')) categoryFilter = "Kesiswaan"; else if (path.includes('ppdb')) categoryFilter = "PPDB";
        const newsQuery = query(collection(db, "berita"), where("kategori", "==", categoryFilter));
        const querySnapshot = await getDocs(newsQuery);
        let posts = [];
        querySnapshot.forEach((docSnap) => { posts.push({ id: docSnap.id, ...docSnap.data() }); });
        posts.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
        if (isHomePage) { posts = posts.slice(0, 3); }
        let htmlContent = '';
        const adminUrl = isHomePage ? 'src/pages/admin.html' : 'admin.html';
        if (posts.length === 0) {
            htmlContent = '<p style="text-align:center; grid-column: 1/-1;">Belum ada konten yang dipublikasikan di kategori ini.</p>';
        } else {
            posts.forEach((data) => {
                const docId = data.id; window.newsDataMap[docId] = data;
                const tempDiv = document.createElement("div"); tempDiv.innerHTML = data.konten || "";
                const plainText = tempDiv.textContent || tempDiv.innerText || "";
                const excerpt = plainText.length > 100 ? plainText.substring(0, 100) + '...' : plainText;
                let urls = Array.isArray(data.gambar) ? data.gambar : [data.gambar]; urls = urls.filter(url => url && url.trim() !== '');
                const sizeClass = data.ukuran ? `size-${data.ukuran}` : 'size-sedang';
                const commonImgStyle = `width: 100%; object-fit: cover; border-radius: 12px; cursor: zoom-in; transition: transform 0.2s; box-shadow: 0 2px 5px rgba(0,0,0,0.05);`;
                const hoverAttr = `onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'"`;
                let youtubeContent = '';
                if (data.youtube) {
                    const ytId = getYouTubeId(data.youtube);
                    if (ytId) {
                        let maxH = data.ukuran === 'kecil' ? '200px' : (data.ukuran === 'besar' ? '500px' : (data.ukuran === 'original' ? '100%' : '350px'));
                        youtubeContent = `<div style="width: 100%; max-height: ${maxH}; aspect-ratio: 16/9; margin-bottom: 15px; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);"><iframe width="100%" height="100%" src="https://www.youtube.com/embed/${ytId}" frameborder="0" allowfullscreen style="border:none;"></iframe></div>`;
                    }
                }
                let imageContent = '';
                if (urls.length > 0) {
                    if (urls.length === 1) imageContent = `<img src="${urls[0]}" class="${sizeClass}" style="width: 100%; object-fit: cover; border-radius: 12px; cursor: zoom-in; margin-bottom: 15px;" onclick="openLightbox('${urls[0]}')">`;
                    else if (urls.length === 2) imageContent = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 15px;"><img src="${urls[0]}" style="${commonImgStyle} height: 300px;" ${hoverAttr} onclick="openLightbox('${urls[0]}')"><img src="${urls[1]}" style="${commonImgStyle} height: 300px;" ${hoverAttr} onclick="openLightbox('${urls[1]}')"></div>`;
                    else if (urls.length === 3) imageContent = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 15px;"><img src="${urls[0]}" style="${commonImgStyle} height: 250px; grid-column: span 2;" ${hoverAttr} onclick="openLightbox('${urls[0]}')"><img src="${urls[1]}" style="${commonImgStyle} height: 180px;" ${hoverAttr} onclick="openLightbox('${urls[1]}')"><img src="${urls[2]}" style="${commonImgStyle} height: 180px;" ${hoverAttr} onclick="openLightbox('${urls[2]}')"></div>`;
                    else imageContent = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 15px;"><img src="${urls[0]}" style="${commonImgStyle} height: 180px;" ${hoverAttr} onclick="openLightbox('${urls[0]}')"><img src="${urls[1]}" style="${commonImgStyle} height: 180px;" ${hoverAttr} onclick="openLightbox('${urls[1]}')"><img src="${urls[2]}" style="${commonImgStyle} height: 180px;" ${hoverAttr} onclick="openLightbox('${urls[2]}')"><div style="position: relative; height: 180px; border-radius: 12px; overflow: hidden; cursor: zoom-in;" ${hoverAttr} onclick="openLightbox('${urls[3]}')"><img src="${urls[3]}" style="width: 100%; height: 100%; object-fit: cover;">${urls.length > 4 ? `<div style="position: absolute; inset: 0; background: rgba(0,0,0,0.5); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; font-weight: bold; backdrop-filter: blur(2px);">+${urls.length - 4}</div>` : ''}</div></div>`;
                }
                htmlContent += `
                    <article class="news-card" style="position: relative; padding: 15px;">
                        <a href="${adminUrl}?edit=${docId}" class="admin-edit-btn" style="display: none; position: absolute; top: 25px; right: 25px; background: #ffc107; color: #000; padding: 8px 12px; border-radius: 5px; text-decoration: none; font-weight: bold; font-size: 0.9rem; box-shadow: 0 4px 10px rgba(0,0,0,0.3); z-index: 20;">✏️ Edit</a>
                        ${youtubeContent}
                        ${imageContent}
                        <div class="news-body" style="padding: 0 5px 10px 5px;">
                            <span class="news-date" style="margin-top:0;">${data.tanggal}</span>
                            <h3 style="margin-top: 0.5rem;">${data.judul}</h3>
                            <p>${excerpt}</p>
                            <br>
                            <a href="javascript:void(0)" onclick="openArticle('${docId}')" class="read-more">Baca Selengkapnya</a>
                        </div>
                    </article>
                `;
            });
        }
        newsGrids.forEach(grid => { grid.innerHTML = htmlContent; });
        onAuthStateChanged(auth, (user) => { if (user) { document.querySelectorAll('.admin-edit-btn').forEach(btn => { btn.style.display = 'inline-block'; }); } });
    } catch (error) { console.error("Gagal memuat:", error); }
}

document.addEventListener('DOMContentLoaded', () => { 
    setupModals(); 
    loadBannerText(); 
    loadStatistics(); // PANGGIL FUNGSI STATISTIK DISINI
    loadExternalLinks(); 
    loadPublicNews(); 
});