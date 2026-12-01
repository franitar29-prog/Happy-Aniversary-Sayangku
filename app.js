(() => {
  const STORAGE_KEY = "anniversary_custom_data_v1";
  const defaultConfig = structuredClone(window.ANNIVERSARY_CONFIG);

  const state = loadState();
  let currentPage = 1;
  let isMusicPlaying = false;
  let activeObjectAudioUrl = null;
  let melodyPlayer = null;

  const bgAudio = document.getElementById("bgAudio");
  const editorDialog = document.getElementById("editorDialog");
  const musicToggleBtn = document.getElementById("musicToggleBtn");
  const musicStatusText = document.getElementById("musicStatusText");
  const musicTitleDisplay = document.getElementById("musicTitleDisplay");
  const musicFileHint = document.getElementById("musicFileHint");

  // ==================== STATE HELPERS ====================
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultConfig);
      const parsed = JSON.parse(raw);
      const mergedMusic = { ...defaultConfig.music, ...(parsed.music || {}) };
      if (!mergedMusic.src && String(mergedMusic.title || "").startsWith("Melodi Untuk Kita")) {
        mergedMusic.title = defaultConfig.music.title;
      }
      return {
        music: mergedMusic,
        page1: { ...defaultConfig.page1, ...(parsed.page1 || {}) },
        page2: { ...defaultConfig.page2, ...(parsed.page2 || {}) },
        page3: { ...defaultConfig.page3, ...(parsed.page3 || {}) }
      };
    } catch {
      return structuredClone(defaultConfig);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  // ==================== RENDERING ====================
  function renderMessageParagraphs(container, text) {
    container.textContent = "";
    const paragraphs = String(text || "")
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      const p = document.createElement("p");
      p.textContent = "";
      container.appendChild(p);
      return;
    }

    for (const block of paragraphs) {
      const p = document.createElement("p");
      const lines = block.split("\n");
      lines.forEach((line, idx) => {
        p.appendChild(document.createTextNode(line));
        if (idx < lines.length - 1) {
          p.appendChild(document.createElement("br"));
        }
      });
      container.appendChild(p);
    }
  }

  function renderAll() {
    // Halaman 1
    document.getElementById("p1-badge").textContent = state.page1.badge;
    document.getElementById("p1-title").textContent = state.page1.title;
    document.getElementById("p1-couple").textContent = state.page1.coupleNames;
    document.getElementById("p1-date").textContent = state.page1.dateText;
    document.getElementById("p1-subtitle").textContent = state.page1.subtitle;
    document.getElementById("p1-btn-text").textContent = state.page1.buttonText;
    document.getElementById("p1-photo-img").src = state.page1.photo;

    // Halaman 2
    document.getElementById("p2-eyebrow").textContent = state.page2.eyebrow;
    document.getElementById("p2-heading").textContent = state.page2.heading;
    renderMessageParagraphs(document.getElementById("p2-message"), state.page2.message);
    document.getElementById("p2-signature").textContent = state.page2.signature;
    document.getElementById("p2-photo-img").src = state.page2.photo;
    document.getElementById("p2-photo-caption").textContent = state.page2.photoCaption;

    // Halaman 3
    document.getElementById("p3-eyebrow").textContent = state.page3.eyebrow;
    document.getElementById("p3-quote").textContent = state.page3.quote;
    document.getElementById("p3-subquote").textContent = state.page3.subQuote;
    document.getElementById("p3-photo-bg").src = state.page3.photo;
    document.getElementById("p3-photo-img").src = state.page3.photo;

    // Musik
    musicTitleDisplay.textContent = state.music.title || "Lagu Pilihan";
  }

  // ==================== PAGE NAVIGATION ====================
  function goToPage(pageNumber) {
    const target = Number(pageNumber);
    if (![1, 2, 3].includes(target)) return;
    currentPage = target;

    document.querySelectorAll(".page-view").forEach((section) => {
      const isMatch = section.id === `page-${target}`;
      section.hidden = !isMatch;
      section.classList.toggle("is-active", isMatch);
    });

    document.querySelectorAll(".nav-pill[data-goto]").forEach((pill) => {
      const isMatch = Number(pill.dataset.goto) === target;
      pill.classList.toggle("is-active", isMatch);
      if (isMatch) {
        pill.setAttribute("aria-current", "page");
      } else {
        pill.removeAttribute("aria-current");
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.addEventListener("click", (event) => {
    const navTrigger = event.target.closest("[data-goto]");
    if (!navTrigger) return;
    const nextPage = Number(navTrigger.dataset.goto);

    // Putar musik otomatis saat menekan tombol utama cover (interaksi pengguna yang sah)
    if (navTrigger.id === "coverNextBtn" && !isMusicPlaying) {
      startMusic();
    }
    goToPage(nextPage);
  });

  document.addEventListener("keydown", (event) => {
    if (editorDialog.open) return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (event.key === "ArrowRight" && currentPage < 3) {
      goToPage(currentPage + 1);
    } else if (event.key === "ArrowLeft" && currentPage > 1) {
      goToPage(currentPage - 1);
    }
  });

  // ==================== MUSIC PLAYER ====================
  function getMelodyPlayer() {
    if (!melodyPlayer && window.RomanticMelodyPlayer) {
      melodyPlayer = new window.RomanticMelodyPlayer();
    }
    return melodyPlayer;
  }

  function updateMusicUI(playing) {
    isMusicPlaying = playing;
    musicToggleBtn.classList.toggle("is-playing", playing);
    musicToggleBtn.setAttribute(
      "aria-label",
      playing ? "Jeda musik latar" : "Putar musik latar"
    );
    musicStatusText.textContent = playing ? "Sedang Diputar" : "Musik Dijeda";
  }

  async function startMusic() {
    const customSrc = activeObjectAudioUrl || (state.music.src || "").trim();

    if (customSrc) {
      getMelodyPlayer()?.pause();
      if (bgAudio.src !== new URL(customSrc, window.location.href).href) {
        bgAudio.src = customSrc;
      }
      try {
        await bgAudio.play();
        updateMusicUI(true);
        return;
      } catch {
        // Jika URL gagal dimuat, fallback ke melodi bawaan
      }
    }

    bgAudio.pause();
    const melody = getMelodyPlayer();
    if (melody) {
      await melody.play();
      updateMusicUI(true);
    }
  }

  function pauseMusic() {
    bgAudio.pause();
    getMelodyPlayer()?.pause();
    updateMusicUI(false);
  }

  musicToggleBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  });

  bgAudio.addEventListener("error", () => {
    if (isMusicPlaying && (state.music.src || activeObjectAudioUrl)) {
      musicFileHint.textContent =
        "File audio tidak bisa diputar; beralih ke melodi bawaan.";
      activeObjectAudioUrl = null;
      getMelodyPlayer()?.play();
    }
  });

  // ==================== EDITOR DIALOG & LIVE SYNC ====================
  function populateEditorFields() {
    document.getElementById("in-music-title").value = state.music.title || "";
    document.getElementById("in-music-url").value = state.music.src || "";

    document.getElementById("in-p1-badge").value = state.page1.badge || "";
    document.getElementById("in-p1-date").value = state.page1.dateText || "";
    document.getElementById("in-p1-title").value = state.page1.title || "";
    document.getElementById("in-p1-couple").value = state.page1.coupleNames || "";
    document.getElementById("in-p1-subtitle").value = state.page1.subtitle || "";
    document.getElementById("in-p1-btntext").value = state.page1.buttonText || "";

    document.getElementById("in-p2-eyebrow").value = state.page2.eyebrow || "";
    document.getElementById("in-p2-heading").value = state.page2.heading || "";
    document.getElementById("in-p2-message").value = state.page2.message || "";
    document.getElementById("in-p2-signature").value = state.page2.signature || "";
    document.getElementById("in-p2-caption").value = state.page2.photoCaption || "";

    document.getElementById("in-p3-eyebrow").value = state.page3.eyebrow || "";
    document.getElementById("in-p3-quote").value = state.page3.quote || "";
    document.getElementById("in-p3-subquote").value = state.page3.subQuote || "";
  }

  function bindTextField(inputId, setter) {
    const el = document.getElementById(inputId);
    el.addEventListener("input", () => {
      setter(el.value);
      renderAll();
      saveState();
    });
  }

  bindTextField("in-music-title", (v) => { state.music.title = v; });
  bindTextField("in-music-url", (v) => {
    activeObjectAudioUrl = null;
    state.music.src = v.trim();
    if (isMusicPlaying) startMusic();
  });

  bindTextField("in-p1-badge", (v) => { state.page1.badge = v; });
  bindTextField("in-p1-date", (v) => { state.page1.dateText = v; });
  bindTextField("in-p1-title", (v) => { state.page1.title = v; });
  bindTextField("in-p1-couple", (v) => { state.page1.coupleNames = v; });
  bindTextField("in-p1-subtitle", (v) => { state.page1.subtitle = v; });
  bindTextField("in-p1-btntext", (v) => { state.page1.buttonText = v; });

  bindTextField("in-p2-eyebrow", (v) => { state.page2.eyebrow = v; });
  bindTextField("in-p2-heading", (v) => { state.page2.heading = v; });
  bindTextField("in-p2-message", (v) => { state.page2.message = v; });
  bindTextField("in-p2-signature", (v) => { state.page2.signature = v; });
  bindTextField("in-p2-caption", (v) => { state.page2.photoCaption = v; });

  bindTextField("in-p3-eyebrow", (v) => { state.page3.eyebrow = v; });
  bindTextField("in-p3-quote", (v) => { state.page3.quote = v; });
  bindTextField("in-p3-subquote", (v) => { state.page3.subQuote = v; });

  // Kompres foto agar muat di localStorage dengan kualitas tetap jernih
  function compressImageFile(file, maxDimension = 1600, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Gagal membaca gambar."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("File bukan gambar yang valid."));
        img.onload = () => {
          const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
          const width = Math.round(img.width * scale);
          const height = Math.round(img.height * scale);

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          const mime = file.type === "image/png" && file.size < 400_000
            ? "image/png"
            : "image/jpeg";
          resolve(canvas.toDataURL(mime, quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function bindPhotoInput(inputId, targetPageKey) {
    const input = document.getElementById(inputId);
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file);
        state[targetPageKey].photo = dataUrl;
        renderAll();
        saveState();
      } catch (err) {
        alert(err.message || "Gagal memuat foto.");
      }
    });
  }

  bindPhotoInput("in-p1-photo-file", "page1");
  bindPhotoInput("in-p2-photo-file", "page2");
  bindPhotoInput("in-p3-photo-file", "page3");

  // Upload file lagu lokal (dipakai oleh input cepat di bilah atas & di dialog editor)
  function handleAudioFileUpload(file) {
    if (!file) return;

    if (activeObjectAudioUrl) {
      URL.revokeObjectURL(activeObjectAudioUrl);
    }
    activeObjectAudioUrl = URL.createObjectURL(file);

    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    state.music.title = cleanName;
    document.getElementById("in-music-title").value = cleanName;
    document.getElementById("in-music-url").value = "";

    if (file.size <= 2_400_000) {
      const reader = new FileReader();
      reader.onload = () => {
        state.music.src = reader.result;
        const saved = saveState();
        musicFileHint.textContent = saved
          ? "Lagu tersimpan di browser & siap diputar."
          : "Lagu diputar untuk sesi ini (ukuran terlalu besar untuk cache browser).";
      };
      reader.readAsDataURL(file);
    } else {
      state.music.src = "";
      saveState();
      musicFileHint.textContent =
        "Lagu diputar untuk sesi ini. Untuk permanen, simpan MP3 di folder assets/ & tulis path-nya.";
    }

    renderAll();
    startMusic();
  }

  document.getElementById("in-music-file").addEventListener("change", (event) => {
    handleAudioFileUpload(event.target.files?.[0]);
  });

  const quickMp3Input = document.getElementById("quickMp3Input");
  document.getElementById("quickMp3Btn").addEventListener("click", () => {
    quickMp3Input.click();
  });
  quickMp3Input.addEventListener("change", (event) => {
    handleAudioFileUpload(event.target.files?.[0]);
  });

  document.getElementById("useBuiltinMelodyBtn").addEventListener("click", () => {
    if (activeObjectAudioUrl) {
      URL.revokeObjectURL(activeObjectAudioUrl);
      activeObjectAudioUrl = null;
    }
    state.music.src = "";
    state.music.title = defaultConfig.music.title;
    document.getElementById("in-music-url").value = "";
    document.getElementById("in-music-title").value = state.music.title;
    document.getElementById("in-music-file").value = "";
    musicFileHint.textContent = "Instrumen Ndoro Ayu bawaan aktif.";
    renderAll();
    saveState();
    startMusic();
  });

  document.getElementById("quickMusicEditBtn").addEventListener("click", () => {
    populateEditorFields();
    if (!editorDialog.open) editorDialog.showModal();
    document.getElementById("editorMusicGroup").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("openEditorBtn").addEventListener("click", () => {
    populateEditorFields();
  });

  document.getElementById("resetDefaultBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    if (activeObjectAudioUrl) {
      URL.revokeObjectURL(activeObjectAudioUrl);
      activeObjectAudioUrl = null;
    }
    Object.assign(state, structuredClone(defaultConfig));
    populateEditorFields();
    renderAll();
    if (isMusicPlaying) startMusic();
  });

  document.getElementById("exportConfigBtn").addEventListener("click", () => {
    const content = `window.ANNIVERSARY_CONFIG = ${JSON.stringify(state, null, 2)};\n`;
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "config.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  // ==================== DIALOG POLYFILL / FALLBACKS ====================
  // 1. Fallback untuk browser yang belum mendukung Invoker Commands (command / commandfor)
  if (!("commandForElement" in HTMLButtonElement.prototype)) {
    document.querySelectorAll("[command][commandfor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("commandfor"));
        if (!target) return;
        const cmd = btn.getAttribute("command");
        if (cmd === "show-modal" && !target.open) {
          populateEditorFields();
          target.showModal();
        } else if (cmd === "close" && target.open) {
          target.close();
        }
      });
    });
  }

  // 2. Fallback wajib untuk closedby="any" (light-dismiss saat klik di luar kotak dialog)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    editorDialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, editorDialog);
    });
    editorDialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, editorDialog)) {
        editorDialog.close();
      }
    });
  }

  // ==================== INIT ====================
  renderAll();
  goToPage(1);
})();
