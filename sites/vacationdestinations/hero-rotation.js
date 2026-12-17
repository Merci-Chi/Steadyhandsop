/* Native, silent hero rotation. Only use direct video assets cleared for
   publication. The YouTube URLs below are source references, NOT media URLs.
   Set each file to an actual relative MP4/WebM path after uploading the clip. */
(() => {
  "use strict";

  const sources = [
    { source: "https://youtu.be/xea6FqO1jCg", file: null, suggestedFile: "videos/hero/clip-01.mp4" },
    { source: "https://youtu.be/pwcRR6bQZvI", file: null, suggestedFile: "videos/hero/westgate-resort.mp4" },
    { source: "https://youtu.be/akE5hhl-tE4", file: null, suggestedFile: "videos/hero/westgate-myrtle.mp4" },
    { source: "https://youtu.be/ZvFBY1J2NGg", file: null, suggestedFile: "videos/hero/villa-del-palmar-cancun.mp4" }
  ];
  const clips = sources.filter(({ file }) =>
    typeof file === "string" && /\.(?:mp4|webm)(?:[?#].*)?$/i.test(file) &&
    !/^(?:https?:)?\/\//i.test(file)
  );
  const background = document.querySelector(".vd-hero-background");
  const hero = background && background.closest(".vd-hero");
  if (!hero || !clips.length || navigator.connection?.saveData) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const photoMs = 5000;
  const clipMs = 10000;
  const fadeMs = 750;
  const loadTimeoutMs = 12000;

  const video = document.createElement("video");
  video.className = "vd-hero-video";
  video.muted = true;
  video.defaultMuted = true;
  video.volume = 0;
  video.playsInline = true;
  video.preload = "none";
  video.controls = false;
  video.tabIndex = -1;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("aria-hidden", "true");
  video.setAttribute("disablepictureinpicture", "");
  video.disableRemotePlayback = true;
  background.appendChild(video);

  const toggle = document.createElement("button");
  toggle.className = "vd-hero-motion-toggle";
  toggle.type = "button";
  toggle.hidden = true;
  hero.appendChild(toggle);
  const updateToggle = () => {
    const label = userPaused ? "Play background motion" : "Pause background motion";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.innerHTML = userPaused
      ? '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l12-7z"/></svg>'
      : '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  };

  let inView = !("IntersectionObserver" in window);
  let userPaused = false;
  let nextIndex = 0;
  let consecutiveFailures = 0;
  let timer = 0;
  let cleanupTimer = 0;
  let generation = 0;
  let removeListeners = () => {};

  const allowed = () => inView && !document.hidden && !motion.matches && !userPaused;
  const releaseVideo = () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
  const cancel = () => {
    generation++;
    clearTimeout(timer);
    clearTimeout(cleanupTimer);
    removeListeners();
    removeListeners = () => {};
    video.classList.remove("is-visible");
    video.pause();
    const token = generation;
    cleanupTimer = setTimeout(() => {
      if (token === generation) releaseVideo();
    }, fadeMs);
  };
  const schedule = () => {
    clearTimeout(timer);
    if (allowed() && consecutiveFailures < clips.length) {
      timer = setTimeout(beginClip, photoMs);
    }
  };

  function beginClip() {
    if (!allowed()) return;
    const token = ++generation;
    clearTimeout(cleanupTimer);
    const clip = clips[nextIndex];
    nextIndex = (nextIndex + 1) % clips.length;
    let playing = false;
    let playbackTimer = 0;

    const finish = (failed = false) => {
      if (token !== generation) return;
      if (failed) consecutiveFailures++;
      else consecutiveFailures = 0;
      cancel();
      if (consecutiveFailures >= clips.length) toggle.hidden = true;
      schedule();
    };
    const onPlaying = () => {
      if (token !== generation || playing) return;
      if (!allowed()) { cancel(); return; }
      playing = true;
      clearTimeout(timer);
      video.classList.add("is-visible");
      toggle.hidden = false;
      playbackTimer = setTimeout(() => finish(false), clipMs);
    };
    const onError = () => finish(true);
    const onEnded = () => finish(false);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("error", onError);
    video.addEventListener("ended", onEnded);
    removeListeners = () => {
      clearTimeout(playbackTimer);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("error", onError);
      video.removeEventListener("ended", onEnded);
    };
    timer = setTimeout(() => finish(true), loadTimeoutMs);
    video.src = clip.file;
    video.preload = "auto";
    video.muted = true;
    Promise.resolve(video.play()).catch(() => finish(true));
  }

  const resync = () => {
    cancel();
    if (motion.matches) toggle.hidden = true;
    if (allowed()) schedule();
  };
  toggle.addEventListener("click", () => {
    userPaused = !userPaused;
    updateToggle();
    resync();
  });
  updateToggle();
  document.addEventListener("visibilitychange", resync);
  if (motion.addEventListener) motion.addEventListener("change", resync);
  else if (motion.addListener) motion.addListener(resync);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      const nowVisible = entry.isIntersecting;
      if (nowVisible === inView) return;
      inView = nowVisible;
      resync();
    }, { threshold: 0 });
    observer.observe(hero);
  } else {
    schedule();
  }
})();
