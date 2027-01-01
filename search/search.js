/* Site search. Reads one small list (index.json) and filters it here in the browser. Nothing you type is sent anywhere. */
(function () {
  "use strict";
  var box = document.getElementById("q"), out = document.getElementById("results"), say = document.getElementById("status"), all = null;
  var fold = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019']/g, "").replace(/[^a-z0-9]+/g, " ").trim(); };
  var q0 = new URLSearchParams(location.search).get("q") || "";
  box.value = q0.slice(0, 100);
  function el(tag, text) { var e = document.createElement(tag); e.textContent = text; return e; }
  function show(q) {
    var words = fold(q).split(" ").filter(Boolean);
    out.textContent = "";
    if (!words.length) { say.textContent = "Type a title, a topic or a kind of puzzle."; return; }
    var hits = [];
    all.forEach(function (x, i) {
      var t = " " + fold(x.t), d = " " + fold(x.d + " " + x.k), n = 0;
      for (var w = 0; w < words.length; w++) {
        var k = " " + words[w].replace(/(.{3})s$/, "$1");
        if (t.indexOf(k) >= 0) n += 3; else if (d.indexOf(k) >= 0) n += 1; else return;
      }
      hits.push([n - (x.p === "Coming soon" ? 2.5 : 0), i, x]);
    });
    hits.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    say.textContent = hits.length ? hits.length + (hits.length === 1 ? " result" : " results") + " for \u201c" + q + "\u201d" : "Nothing found for \u201c" + q + "\u201d. Try one word, like maze, Bible or audiobook.";
    hits.forEach(function (h) {
      var x = h[2], li = document.createElement("li"), a = document.createElement("a");
      a.href = x.u; a.appendChild(el("strong", x.t)); a.appendChild(el("em", x.p ? x.k + " \u2022 " + x.p : x.k)); a.appendChild(el("span", x.d));
      li.appendChild(a); out.appendChild(li);
    });
  }
  fetch("index.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
    all = j; show(box.value);
    box.addEventListener("input", function () { show(box.value); });
  }).catch(function () { say.textContent = "Search did not load. The links below reach every page."; });
})();
