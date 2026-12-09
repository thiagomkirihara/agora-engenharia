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
