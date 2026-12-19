// Isaac Osei portfolio — nav toggle, project galleries, blueprint linkage background
(function () {
  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Galleries
  var arrow = function (d) {
    return '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="' +
      (d < 0 ? "M8 1 3 6l5 5" : "M4 1l5 5-5 5") +
      '" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  };
  document.querySelectorAll(".gallery").forEach(function (g) {
    var figs = g.querySelectorAll("figure");
    if (!figs.length) return;
    var i = 0;
    figs[0].classList.add("active");
    if (figs.length < 2) return;
    var count = document.createElement("span");
    count.className = "gallery-count";
    var nav = document.createElement("div");
    nav.className = "gallery-nav";
    nav.innerHTML = '<button type="button" aria-label="Previous image">' + arrow(-1) +
      '</button><button type="button" aria-label="Next image">' + arrow(1) + "</button>";
    g.appendChild(count);
    g.appendChild(nav);
    var show = function (n) {
      // stop a playing YouTube video when leaving its slide
      var frame = figs[i].querySelector("iframe");
      if (frame) frame.contentWindow && frame.contentWindow.postMessage(
        '{"event":"command","func":"pauseVideo","args":""}', "*");
      var vid = figs[i].querySelector("video");
      if (vid) vid.pause();
      figs[i].classList.remove("active");
      i = (n + figs.length) % figs.length;
      figs[i].classList.add("active");
      count.textContent = i + 1 + " / " + figs.length;
    };
    count.textContent = "1 / " + figs.length;
    nav.children[0].addEventListener("click", function () { show(i - 1); });
    nav.children[1].addEventListener("click", function () { show(i + 1); });
    g.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  });

  // Blueprint linkage background: drifting pin joints joined by thin links
  var canvas = document.getElementById("linkage");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nodes = [], w = 0, h = 0, dpr = 1, LINK = 170;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(70, Math.round((w * h) / 24000));
    nodes = [];
    for (var k = 0; k < n; k++) {
      nodes.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          ctx.strokeStyle = "rgba(15,46,82," + (0.2 * (1 - d / LINK)).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
        }
      }
    }
    ctx.strokeStyle = "rgba(15,46,82,.38)";
    ctx.lineWidth = 1.2;
    nodes.forEach(function (p) {
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.stroke();
    });
  }

  function step() {
    nodes.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
    });
    draw();
    if (!document.hidden) requestAnimationFrame(step);
  }

  resize();
  window.addEventListener("resize", function () { resize(); if (reduce) draw(); });
  if (reduce) { draw(); }
  else {
    requestAnimationFrame(step);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) requestAnimationFrame(step); });
  }
})();
