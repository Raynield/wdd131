const FAVORITES_KEY = "caribe-rhythm-favorites";
const PRACTICE_KEY = "caribe-rhythm-practice-notes";
const WORKSHOP_KEY = "caribe-rhythm-last-registration";

const instruments = [
    {
        id: "bongos",
        name: "Bongos (Macho & Hembra)",
        style: "Salsa",
        role: "Lead syncopation, martillo groove, and chorus campana pattern",
        care: "Loosen tuning lugs slightly after playing and avoid direct sun.",
        image: "images/bongos.jpg",
        alt: "Pair of wooden bongos with natural drumheads"
    },
    {
        id: "guira",
        name: "Guiro, Guira & Guicharo",
        style: "Merengue",
        role: "Steady rhythmic pulse and textural drive across Caribbean styles",
        care: "Clean scraper grooves gently and inspect handles or metal welds.",
        image: "images/guira.jpg",
        alt: "Percussionists playing guiro, guira, and guicharo instruments"
    },
    {
        id: "tambora",
        name: "Dominican Tambora",
        style: "Merengue",
        role: "Two-headed folkloric drum combining hand slaps and stick strikes",
        care: "Balance rope or lug tension evenly and store away from damp floors.",
        image: "images/tambora.jpg",
        alt: "Traditional Dominican tambora drum with natural heads"
    },
    {
        id: "congas",
        name: "Congas (Quinto & Tumba)",
        style: "Salsa",
        role: "Deep tumbao foundation, open tones, bass tones, and crisp slaps",
        care: "Condition natural heads lightly and check hardware periodically.",
        image: "images/congas.jpg",
        alt: "Pair of wooden conga drums on a stand"
    }
];

function getStoredArray(key) {
    const rawValue = localStorage.getItem(key);
    if (!rawValue) {
        return [];
    }
    try {
        const parsed = JSON.parse(rawValue);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveStoredArray(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function initNavigation() {
    const toggleBtn = document.querySelector("#menu-toggle");
    const navElement = document.querySelector("#primary-nav");

    if (!toggleBtn || !navElement) {
        return;
    }

    toggleBtn.addEventListener("click", () => {
        const isOpen = navElement.classList.toggle("open");
        toggleBtn.setAttribute("aria-expanded", `${isOpen}`);
    });
}

function renderInstruments(filterMode = "all") {
    const grid = document.querySelector("#instrument-grid");
    const favCountSpan = document.querySelector("#fav-count");

    if (!grid) {
        return;
    }

    const favorites = getStoredArray(FAVORITES_KEY);

    if (favCountSpan) {
        favCountSpan.textContent = `${favorites.length}`;
    }

    const filteredItems = instruments.filter((item) => {
        if (filterMode === "all") {
            return true;
        }
        if (filterMode === "favorites") {
            return favorites.includes(item.id);
        }
        return item.style === filterMode;
    });

    if (filteredItems.length === 0) {
        grid.innerHTML = `<p class="section-intro">No instruments match this filter yet. Click a button above to view more.</p>`;
        return;
    }

    grid.innerHTML = filteredItems
        .map((item) => {
            const isSaved = favorites.includes(item.id);
            const btnLabel = isSaved ? "Saved in Favorites" : "Save to Favorites";
            const btnClass = isSaved ? "fav-toggle saved" : "fav-toggle";

            return `
                <article class="card">
                    <img src="${item.image}" alt="${item.alt}" class="card-thumb" width="600" height="400" loading="lazy">
                    <span class="badge">${item.style}</span>
                    <h3>${item.name}</h3>
                    <p><strong>Ensemble Role:</strong> ${item.role}</p>
                    <p><strong>Care Tip:</strong> ${item.care}</p>
                    <button type="button" class="${btnClass}" data-id="${item.id}" aria-pressed="${isSaved}">${btnLabel}</button>
                </article>
            `;
        })
        .join("");

    grid.querySelectorAll(".fav-toggle").forEach((button) => {
        button.addEventListener("click", () => {
            toggleFavorite(button.dataset.id, filterMode);
        });
    });
}

function toggleFavorite(instrumentId, activeFilter) {
    const currentFavs = getStoredArray(FAVORITES_KEY);
    const exists = currentFavs.includes(instrumentId);

    const updatedFavs = exists
        ? currentFavs.filter((id) => id !== instrumentId)
        : [...currentFavs, instrumentId];

    saveStoredArray(FAVORITES_KEY, updatedFavs);
    renderInstruments(activeFilter);
}

function initInstrumentFilters() {
    const grid = document.querySelector("#instrument-grid");
    if (!grid) {
        return;
    }

    let currentFilter = "all";
    const filterButtons = document.querySelectorAll(".filter-btn");

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            currentFilter = btn.dataset.filter || "all";
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            renderInstruments(currentFilter);
        });
    });

    renderInstruments(currentFilter);
}

function renderPracticeNotes() {
    const listElement = document.querySelector("#practice-list");
    if (!listElement) {
        return;
    }

    const notes = getStoredArray(PRACTICE_KEY);

    if (notes.length === 0) {
        listElement.innerHTML = `<li class="note-item"><span>No saved practice goals yet. Add your first rhythm drill above.</span></li>`;
        return;
    }

    listElement.innerHTML = notes
        .map(
            (entry, index) => `
                <li class="note-item">
                    <span><strong>${entry.focus}:</strong> ${entry.goal}</span>
                    <button type="button" class="delete-note" data-index="${index}">Remove</button>
                </li>
            `
        )
        .join("");

    listElement.querySelectorAll(".delete-note").forEach((btn) => {
        btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.index);
            const updated = getStoredArray(PRACTICE_KEY).filter((_, i) => i !== idx);
            saveStoredArray(PRACTICE_KEY, updated);
            renderPracticeNotes();
        });
    });
}

function initPracticePlanner() {
    const form = document.querySelector("#practice-form");
    const focusSelect = document.querySelector("#practice-focus");
    const noteInput = document.querySelector("#practice-note");

    if (!form || !focusSelect || !noteInput) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const trimmedGoal = noteInput.value.trim();
        if (!trimmedGoal) {
            return;
        }

        const existing = getStoredArray(PRACTICE_KEY);
        const updated = [{ focus: focusSelect.value, goal: trimmedGoal }, ...existing];
        saveStoredArray(PRACTICE_KEY, updated);
        noteInput.value = "";
        renderPracticeNotes();
    });

    renderPracticeNotes();
}

function initWorkshopForm() {
    const form = document.querySelector("#workshop-form");
    const banner = document.querySelector("#workshop-confirmation");

    if (!form || !banner) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const submittedName = params.get("participantName");

    if (submittedName) {
        const track = params.get("workshopTrack") || "General Percussion";
        const level = params.get("experienceLevel") || "Beginner";
        const date = params.get("sessionDate") || "Upcoming";
        const record = { name: submittedName, track, level, date };

        localStorage.setItem(WORKSHOP_KEY, JSON.stringify(record));

        banner.hidden = false;
        banner.innerHTML = `
            <p><strong>Registration Confirmed for ${record.name}!</strong></p>
            <p>Track: ${record.track} | Level: ${record.level} | Date: ${record.date}</p>
        `;
        return;
    }

    const savedRaw = localStorage.getItem(WORKSHOP_KEY);
    if (savedRaw) {
        try {
            const saved = JSON.parse(savedRaw);
            banner.hidden = false;
            banner.innerHTML = `<p>Last saved workshop registration: <strong>${saved.name}</strong> (${saved.track} — ${saved.date}).</p>`;
        } catch {
            banner.hidden = true;
        }
    }
}

function setFooterMetadata() {
    const yearSpan = document.querySelector("#copyright-year");
    const modifiedSpan = document.querySelector("#last-modified");

    if (yearSpan) {
        yearSpan.textContent = `${new Date().getFullYear()}`;
    }

    if (modifiedSpan) {
        modifiedSpan.textContent = `Last Modification: ${document.lastModified}`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initInstrumentFilters();
    initPracticePlanner();
    initWorkshopForm();
    setFooterMetadata();
});