/* Vacation Destinations: rotate the supplied YouTube clips using the official
   IFrame Player API. Do not download or rehost the original videos. */
(() => {
  "use strict";

  // Each clip begins a few seconds in and plays for approximately 10 seconds.
  // These are editable time offsets, not hand-selected scene boundaries.
  const clips = [
    { id: "xea6FqO1jCg", start: 5, title: "Vacation destinations" },
    { id: "pwcRR6bQZvI", start: 5, title: "Westgate Resort" },
    { id: "akE5hhl-tE4", start: 5, title: "Westgate Myrtle" },
    { id: "ZvFBY1J2NGg", start: 5, title: "Villa del Palmar Cancún" }
  ];
  const background = document.querySelector(".vd-hero-background");
  const hero = background && background.closest(".vd-hero");
  if (!hero || navigator.connection?.saveData) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const photoMs = 3000;
  const clipMs = 10000;
  const fadeMs = 750;
  const loadTimeoutMs = 16000;
  let apiPromise;
  let active = null;
  let nextIndex = 0;
  let failures = 0;
  let generation = 0;
  let timer = 0;
  let userPaused = false;
  let inView = !("IntersectionObserver" in window);

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "vd-hero-motion-toggle";
  toggle.hidden = true;
  hero.appendChild(toggle);

  function updateToggle() {
    const label = userPaused ? "Play background videos" : "Pause background videos";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.innerHTML = userPaused
      ? '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l12-7z"/></svg>'
      : '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  }
  updateToggle();

  const allowed = () => inView && !document.hidden && !motion.matches && !userPaused;
  const isCurrent = attempt => active === attempt && generation === attempt.generation;
  function loadAPI() {
    if (typeof window.YT?.Player === "function") return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const deadline = Date.now() + 14000;
      let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!script) {
        script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }
      let pollTimer;
      const cleanup = () => {
        clearTimeout(pollTimer);
        script.removeEventListener("error", onError);
      };
      const onError = () => {
        cleanup();
        script.remove();
        reject(new Error("YouTube API unavailable"));
      };
      script.addEventListener("error", onError, { once: true });
      const poll = () => {
        if (typeof window.YT?.Player === "function") {
          cleanup();
          resolve(window.YT);
        } else if (Date.now() >= deadline) {
          onError();
        } else {
          pollTimer = setTimeout(poll, 100);
        }
      };
      poll();
    }).catch(error => {
      apiPromise = null;
      throw error;
    });
    return apiPromise;
  }

  function fitPlayer(attempt) {
    if (!attempt.iframe) return;
    const width = Math.max(background.clientWidth, background.clientHeight * 16 / 9, 356);
    attempt.iframe.style.width = Math.ceil(width) + "px";
    attempt.iframe.style.height = Math.max(200, Math.ceil(width * 9 / 16)) + "px";
  }

  function retire() {
    generation++;
    clearTimeout(timer);
    const previous = active;
    active = null;
    if (!previous) return;
    clearTimeout(previous.deadline);
    clearTimeout(previous.playTimer);
    previous.layer?.classList.remove("is-visible");
    try { previous.player?.pauseVideo(); } catch (_) {}
    const destroy = () => {
      try { previous.player?.destroy(); } catch (_) {}
      previous.layer?.remove();
    };
    // Don't expose an empty or buffering player during the fade.
    if (previous.played && !motion.matches) setTimeout(destroy, fadeMs);
    else destroy();
  }

  function schedule(delay = photoMs) {
    clearTimeout(timer);
    if (!allowed()) return;
    timer = setTimeout(beginClip, delay);
  }

  function finish(attempt, failed) {
    if (!isCurrent(attempt)) return;
    failures = failed ? failures + 1 : 0;
    retire();
    if (failures >= clips.length) {
      // All four players were unavailable. Leave the photo visible and
      // give the visitor a manual retry instead of continuously retrying.
      userPaused = true;
      toggle.hidden = motion.matches;
      updateToggle();
      return;
    }
    schedule(failed ? 1500 : photoMs);
  }

  function armDeadline(attempt) {
    clearTimeout(attempt.deadline);
    attempt.deadline = setTimeout(() => finish(attempt, true), loadTimeoutMs);
  }

  function mutedPlay(attempt) {
    if (!isCurrent(attempt)) return;
    try {
      attempt.player.mute();
      attempt.player.setVolume(0);
      attempt.player.playVideo();
    } catch (_) {
      finish(attempt, true);
    }
  }

  async function beginClip() {
    if (!allowed()) return;
    const clip = clips[nextIndex];
    nextIndex = (nextIndex + 1) % clips.length;
    const attempt = { generation: ++generation, clip, played: false, blocked: false };
    active = attempt;
    armDeadline(attempt);
    try {
      const YT = await loadAPI();
      if (!isCurrent(attempt) || !allowed()) return;
      const layer = document.createElement("div");
      layer.className = "vd-hero-youtube";
      const iframe = document.createElement("iframe");
      iframe.title = clip.title + " background video";
      iframe.tabIndex = -1;
      iframe.setAttribute("allow", "autoplay; encrypted-media; fullscreen; picture-in-picture");
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      const params = new URLSearchParams({
        enablejsapi: "1",
        autoplay: "0",
        controls: "0",
        playsinline: "1",
        rel: "0",
        fs: "0",
        disablekb: "1",
        start: String(clip.start),
        end: String(clip.start + Math.ceil(clipMs / 1000)),
        origin: window.location.origin
      });
      iframe.src = "https://www.youtube.com/embed/" + clip.id + "?" + params.toString();
      attempt.layer = layer;
      attempt.iframe = iframe;
      fitPlayer(attempt);
      layer.appendChild(iframe);
      background.appendChild(layer);

      attempt.player = new YT.Player(iframe, {
        events: {
          onReady(event) {
            if (!isCurrent(attempt)) { try { event.target.destroy(); } catch (_) {} return; }
            attempt.player = event.target;
            fitPlayer(attempt);
            armDeadline(attempt);
            if (allowed()) mutedPlay(attempt);
          },
          onStateChange(event) {
            if (!isCurrent(attempt)) return;
            if (event.data === 1) { // YT.PlayerState.PLAYING
              if (!allowed()) { retire(); return; }
              try { event.target.mute(); event.target.setVolume(0); } catch (_) {}
              if (attempt.played) return;
              attempt.played = true;
              attempt.blocked = false;
              clearTimeout(attempt.deadline);
              failures = 0;
              layer.classList.add("is-visible");
              toggle.hidden = false;
              updateToggle();
              attempt.playTimer = setTimeout(() => finish(attempt, false), clipMs);
            } else if (event.data === 0) { // YT.PlayerState.ENDED
              finish(attempt, !attempt.played);
            }
          },
          onError() { finish(attempt, true); },
          onAutoplayBlocked() {
            if (!isCurrent(attempt)) return;
            clearTimeout(attempt.deadline);
            clearTimeout(attempt.playTimer);
            layer.classList.remove("is-visible");
            attempt.played = false;
            attempt.blocked = true;
            userPaused = true;
            toggle.hidden = false;
            updateToggle();
          }
        }
      });
    } catch (_) {
      finish(attempt, true);
    }
  }

  toggle.addEventListener("click", () => {
    if (userPaused) {
      userPaused = false;
      failures = 0;
      updateToggle();
      if (active?.blocked && allowed()) {
        // Invoke play synchronously within the click to satisfy autoplay
        // policies in browsers that require a user gesture.
        active.blocked = false;
        armDeadline(active);
        mutedPlay(active);
      } else {
        retire();
        if (allowed()) schedule(0);
      }
    } else {
      userPaused = true;
      retire();
      updateToggle();
    }
  });

  function resync() {
    retire();
    if (motion.matches) toggle.hidden = true;
    if (allowed()) {
      loadAPI().catch(() => {});
      schedule();
    } else if (userPaused && !motion.matches) {
      toggle.hidden = false;
    }
  }
  document.addEventListener("visibilitychange", resync);
  if (motion.addEventListener) motion.addEventListener("change", resync);
  else if (motion.addListener) motion.addListener(resync);
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => { if (active) fitPlayer(active); }).observe(background);
  } else {
    window.addEventListener("resize", () => { if (active) fitPlayer(active); });
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === inView) return;
      inView = entry.isIntersecting;
      resync();
    }, { threshold: 0 }).observe(hero);
  } else {
    resync();
  }
})();
