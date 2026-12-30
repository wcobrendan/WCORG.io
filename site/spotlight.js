(() => {
  "use strict";
  const video = document.querySelector("#spotlight"), button = document.querySelector("#video-toggle"), label = document.querySelector("#video-label");
  if (!video || !button || !label) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dataSaver = navigator.connection?.saveData === true;
  let userPaused = false;
  function update() {
    const playing = !video.paused && !video.ended;
    button.classList.toggle("is-playing", playing);
    button.setAttribute("aria-label", playing ? "Pause spotlight video" : "Play spotlight video");
    label.textContent = playing ? "Pause film" : "Play film";
  }
  async function play() {
    if (!video.getAttribute("src")) video.src = video.dataset.src;
    video.muted = true;
    try { await video.play(); } catch { update(); }
  }
  button.addEventListener("click", () => {
    if (video.paused) { userPaused = false; play(); }
    else { userPaused = true; video.pause(); }
  });
  for (const e of ["play","pause","ended","error"]) video.addEventListener(e,update);
  reduced.addEventListener?.("change", () => { if (reduced.matches) video.pause(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) video.pause();
    else if (!userPaused && !reduced.matches && !dataSaver && video.getAttribute("src")) play();
  });
  if ("IntersectionObserver" in window) {
    let first = true;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!userPaused && !reduced.matches && !dataSaver && !document.hidden) play();
      } else if (!first) video.pause();
      first = false;
    },{threshold:0.25}).observe(video);
  } else if (!reduced.matches && !dataSaver) play();
  const dialog = document.querySelector("#instagram-dialog");
  if (dialog) new MutationObserver(() => { if (dialog.open) video.pause(); }).observe(dialog,{attributes:true,attributeFilter:["open"]});
  update();
})();
