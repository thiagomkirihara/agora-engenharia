(function () {
  "use strict";

  var WA = "5511947315260";

  document.documentElement.classList.add("js");

  document.querySelectorAll("[data-collapse]").forEach(function (box) {
    var labels = box.getAttribute("data-collapse").split("|");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "more-toggle";
    btn.setAttribute("aria-expanded", "false");
    if (box.id) btn.setAttribute("aria-controls", box.id);
    btn.textContent = labels[0];
    btn.addEventListener("click", function () {
      var open = box.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? (labels[1] || labels[0]) : labels[0];
    });
    box.insertAdjacentElement("afterend", btn);
  });

  var toggle = document.querySelector(".menu-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    document.querySelectorAll("[data-trace]").forEach(function (svg) {
      svg.querySelectorAll("path, line, polyline, rect, circle").forEach(function (el) {
        if (el.classList.contains("no-draw") || el.classList.contains("fade") || el.closest("defs")) return;
        var len = 0;
        try { len = el.getTotalLength(); } catch (e) { len = 0; }
        if (!len) return;
        el.style.setProperty("--len", Math.ceil(len));
        var g = el.closest("[data-d]");
        if (g) el.style.setProperty("--d", g.getAttribute("data-d") + "s");
      });
      svg.querySelectorAll(".fade[data-d]").forEach(function (el) {
        el.style.setProperty("--d", el.getAttribute("data-d") + "s");
      });
      svg.classList.add("draw");
    });
  }

  document.querySelectorAll("[data-carousel]").forEach(function (track) {
    var items = Array.prototype.slice.call(track.children);
    if (items.length < 2) return;
    var mq = window.matchMedia("(max-width: 620px)");
    var dots = document.createElement("div");
    dots.className = "carousel-dots";
    var buttons = items.map(function (item, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Ir para o item " + (i + 1));
      b.addEventListener("click", function () { stop(); go(i); });
      dots.appendChild(b);
      return b;
    });
    track.insertAdjacentElement("afterend", dots);
    var current = 0, timer = null, visible = false, stopped = false;
    function go(i) {
      current = (i + items.length) % items.length;
      track.scrollTo({ left: items[current].offsetLeft - track.offsetLeft, behavior: "smooth" });
    }
    function mark() {
      var x = track.scrollLeft, best = 0, d = Infinity;
      items.forEach(function (it, i) { var dd = Math.abs(it.offsetLeft - track.offsetLeft - x); if (dd < d) { d = dd; best = i; } });
      current = best;
      buttons.forEach(function (b, i) { b.setAttribute("aria-current", i === best ? "true" : "false"); });
    }
    function stop() { stopped = true; clearInterval(timer); timer = null; track.classList.remove("nudge"); }
    track.addEventListener("animationend", function () { track.classList.remove("nudge"); });
    function run() {
      clearInterval(timer); timer = null;
      if (stopped || reduce || !visible || !mq.matches) return;
      timer = setInterval(function () {
        track.classList.remove("nudge");
        void track.offsetWidth;
        track.classList.add("nudge");
      }, 3200);
    }
    track.addEventListener("scroll", function () { window.requestAnimationFrame(mark); }, { passive: true });
    ["touchstart", "pointerdown", "wheel", "keydown"].forEach(function (ev) { track.addEventListener(ev, stop, { passive: true }); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; run(); }, { threshold: 0.5 }).observe(track);
    }
    if (mq.addEventListener) mq.addEventListener("change", run);
    mark();
  });

  document.querySelectorAll("ul[data-limit]").forEach(function (ul) {
    var limit = parseInt(ul.getAttribute("data-limit"), 10);
    var items = Array.prototype.slice.call(ul.children);
    if (items.length <= limit + 1) return;
    var extra = items.slice(limit);
    extra.forEach(function (li) { li.classList.add("is-hidden"); });
    var li = document.createElement("li");
    li.className = "chip-more";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "+ " + extra.length + " cidades";
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      extra.forEach(function (x) { x.classList.toggle("is-hidden", !open); });
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Mostrar menos" : "+ " + extra.length + " cidades";
      ul.appendChild(li);
    });
    li.appendChild(btn);
    ul.appendChild(li);
  });

  var form = document.getElementById("orcamento");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = form.elements;
      var lines = [
        "Olá, Ágora Engenharia! Gostaria de um orçamento.",
        "",
        "Nome: " + f.nome.value.trim(),
        "Cidade: " + f.cidade.value.trim(),
        "Serviço: " + f.servico.value,
        f.tipo.value ? "Tipo de imóvel/obra: " + f.tipo.value : "",
        "",
        f.mensagem.value.trim()
      ].filter(function (l, i, arr) { return l !== "" || (arr[i - 1] !== ""); });
      var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });

    var params = new URLSearchParams(window.location.search);
    var s = params.get("servico");
    if (s && form.elements.servico) {
      var hit = Array.prototype.find.call(form.elements.servico.options, function (o) {
        return o.value.toLowerCase().indexOf(s.toLowerCase()) === 0;
      });
      if (hit) hit.selected = true;
    }
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
