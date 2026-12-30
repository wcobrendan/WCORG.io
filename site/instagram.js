(() => {
  "use strict";
  const dialog = document.getElementById("instagram-dialog");
  const host = document.getElementById("embed-host");
  const title = document.getElementById("embed-title");
  const original = document.getElementById("original-post");
  let opener = null;
  for (const button of document.querySelectorAll("button.preview")) {
    button.addEventListener("click", () => {
      const { post, kind, label } = button.dataset;
      if (!/^[A-Za-z0-9_-]{6,32}$/.test(post || "") || !["p","reel"].includes(kind)) return;
      const source = button.closest("article")?.querySelector(".post-image")?.href;
      if (!source) return;
      let url;
      try { url = new URL(source); } catch { return; }
      const path = url.pathname.split("/").filter(Boolean);
      const expectedPath = path.length === 2
        ? path[0] === kind && path[1] === post
        : path.length === 3 && /^[A-Za-z0-9_.]{1,30}$/.test(path[0]) && path[1] === kind && path[2] === post;
      if (url.origin !== "https://www.instagram.com" || url.username || url.password || url.search || url.hash || !expectedPath) return;
      if (typeof dialog.showModal !== "function") {
        window.open(url.href, "_blank", "noopener,noreferrer");
        return;
      }
      opener = button;
      title.textContent = label || "Instagram";
      original.href = url.href;
      const frame = document.createElement("iframe");
      frame.title = "Instagram preview: " + (label || "Featured post");
      frame.referrerPolicy = "no-referrer";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
      frame.allow = "fullscreen";
      frame.allowFullscreen = true;
      frame.src = "https://www.instagram.com/" + kind + "/" + post + "/embed/";
      host.replaceChildren(frame);
      dialog.showModal();
      document.getElementById("close-embed").focus();
    });
  }
  document.getElementById("close-embed").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    host.replaceChildren();
    original.removeAttribute("href");
    if (opener) opener.focus();
    opener = null;
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();
