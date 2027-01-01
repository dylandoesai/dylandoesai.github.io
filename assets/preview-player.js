/* 60-second preview player. Without this file the plain browser audio control is used instead. */
(function () {
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }

  document.querySelectorAll(".pv").forEach(function (card) {
    var audio = card.querySelector("audio"), ui = card.querySelector(".pv-ui"), btn = card.querySelector(".pv-btn"),
        bar = card.querySelector(".pv-bar"), now = card.querySelector(".pv-now"), len = card.querySelector(".pv-len"),
        name = card.getAttribute("data-name") || card.querySelector("h3").textContent.trim(), dragging = false;

    function total() { return isFinite(audio.duration) && audio.duration > 0 ? audio.duration : Number(bar.max); }
    function draw(t) {
      if (!dragging) bar.value = t;
      bar.style.setProperty("--p", (100 * t / total()) + "%");
      bar.setAttribute("aria-valuetext", clock(t) + " of " + clock(total()));
      now.textContent = clock(t);
    }
    function state() {
      var on = !audio.paused && !audio.ended;
      card.classList.toggle("pv-on", on);
      btn.setAttribute("aria-label", (on ? "Pause " : "Play ") + name);
      if (on) requestAnimationFrame(tick);
    }
    function tick() { if (audio.paused) return; if (!dragging) draw(audio.currentTime); requestAnimationFrame(tick); }
    function ready() { bar.max = total(); len.textContent = clock(total()); draw(audio.currentTime); }

    audio.removeAttribute("controls");
    ui.hidden = false;
    audio.addEventListener("loadedmetadata", ready);
    if (audio.readyState >= 1) ready();
    ["play", "pause"].forEach(function (e) { audio.addEventListener(e, state); });
    audio.addEventListener("ended", function () { audio.currentTime = 0; state(); draw(0); });
    audio.addEventListener("error", function () { ui.hidden = true; audio.setAttribute("controls", ""); });
    btn.addEventListener("click", function () {
      if (!audio.paused) { audio.pause(); return; }
      var p = audio.play(); if (p) p.catch(state);
    });
    bar.addEventListener("input", function () { dragging = true; draw(Number(bar.value)); });
    bar.addEventListener("change", function () { audio.currentTime = Number(bar.value); dragging = false; draw(Number(bar.value)); });
    state();
  });

  // Only one thing plays at a time, including the plain episode previews further down the page.
  document.addEventListener("play", function (e) {
    document.querySelectorAll("audio").forEach(function (a) { if (a !== e.target) a.pause(); });
  }, true);
})();
