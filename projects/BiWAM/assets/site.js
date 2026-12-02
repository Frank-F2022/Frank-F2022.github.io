(() => {
  const video = document.getElementById("demo-video");
  const title = document.getElementById("video-title");
  const count = document.getElementById("video-count");
  const buttons = [...document.querySelectorAll(".clip")];
  const previous = document.getElementById("video-previous");
  const next = document.getElementById("video-next");
  const start = document.getElementById("video-start");
  let current = 0;
  let inView = false;
  let wantsPlayback = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function canPlayInView() {
    return inView && !document.hidden;
  }

  function showPoster() {
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    video.controls = false;
    start.hidden = false;
  }

  function playVideo() {
    const source = `assets/videos/${buttons[current].dataset.file}.mp4`;
    if (video.getAttribute("src") !== source) video.src = source;
    video.controls = true;
    start.hidden = true;
    video.play().catch((error) => {
      if (error.name === "AbortError" || video.getAttribute("src") !== source) return;
      wantsPlayback = false;
      showPoster();
    });
  }

  function syncPlayback() {
    if (canPlayInView()) {
      if (wantsPlayback && video.paused) playVideo();
    } else if (!video.paused) {
      video.pause();
    }
  }

  function selectVideo(index) {
    if (index < 0 || index >= buttons.length || index === current) return;
    const button = buttons[index];
    const file = button.dataset.file;
    video.pause();
    video.poster = `assets/posters/${file}.jpg`;
    title.textContent = button.dataset.title;
    count.textContent = `${index + 1} / ${buttons.length}`;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    current = index;
    previous.disabled = current === 0;
    next.disabled = current === buttons.length - 1;
    if (wantsPlayback && canPlayInView()) playVideo();
    else showPoster();
  }

  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      selectVideo(index);
      if (!inView) video.scrollIntoView({ block: "center" });
    });
  });
  previous.addEventListener("click", () => selectVideo(current - 1));
  next.addEventListener("click", () => selectVideo(current + 1));
  start.addEventListener("click", () => {
    wantsPlayback = true;
    playVideo();
    video.focus();
  });
  video.addEventListener("play", () => {
    wantsPlayback = true;
  });
  video.addEventListener("pause", () => {
    // Scrolling away pauses playback without changing the viewer's choice.
    if (canPlayInView() && video.paused) wantsPlayback = false;
  });
  document.addEventListener("visibilitychange", syncPlayback);

  video.muted = true;
  showPoster();
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.4;
    syncPlayback();
  }, { threshold: 0.4 });
  observer.observe(video);
})();

(() => {
  const code = document.getElementById("bibtex-code");
  const copy = document.getElementById("bibtex-copy");
  const status = document.getElementById("bibtex-status");

  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "BibTeX copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "BibTeX selected. Use your device’s Copy command.";
    }
  });
})();
