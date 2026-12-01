/* QUEST-DL site script: code highlighting, copy buttons, tabs, table of contents */
const SITE = {
  repo: "",   // repository URL; when set, a link appears in the header
};

(function () {
  "use strict";

  if (SITE.repo) {
    var nav = document.querySelector(".nav");
    if (nav) {
      var a = document.createElement("a");
      a.href = SITE.repo; a.textContent = "Repository"; a.rel = "noopener";
      nav.appendChild(a);
    }
  }

  /* Python highlighting (small, regex based) */
  var KW = /^(import|from|as|for|in|if|else|elif|try|except|return|def|class|with|True|False|None|and|or|not|lambda|pass|raise|while)$/;
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function highlight(src) {
    var re = /(#[^\n]*)|("""[\s\S]*?"""|"[^"\n]*"|'[^'\n]*')|(\b\d+\.?\d*(?:e-?\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)(\s*\()?/g;
    var out = "", last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += '<span class="tk-c">' + esc(m[1]) + "</span>";
      else if (m[2]) out += '<span class="tk-s">' + esc(m[2]) + "</span>";
      else if (m[3]) out += '<span class="tk-n">' + esc(m[3]) + "</span>";
      else if (KW.test(m[4])) out += '<span class="tk-k">' + esc(m[4]) + "</span>" + esc(m[5] || "");
      else if (m[5]) out += '<span class="tk-f">' + esc(m[4]) + "</span>" + esc(m[5]);
      else out += esc(m[4]);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  document.querySelectorAll("pre code.lang-python").forEach(function (el) {
    el.innerHTML = highlight(el.textContent);
  });

  /* copy buttons */
  document.querySelectorAll(".code").forEach(function (box) {
    var pre = box.querySelector("pre");
    if (!pre || !navigator.clipboard) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "copy"; b.textContent = "Copy";
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(pre.innerText).then(function () {
        b.textContent = "Copied";
        setTimeout(function () { b.textContent = "Copy"; }, 1600);
      });
    });
    box.appendChild(b);
  });

  /* tabs */
  document.querySelectorAll(".tabs").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % tabs.length, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    select(0);
  });

  /* table of contents */
  var toc = document.querySelector("[data-toc]");
  var article = document.querySelector(".article");
  if (toc && article) {
    var ul = document.createElement("ul");
    var heads = article.querySelectorAll("h2, h3");
    var links = [];
    heads.forEach(function (h) {
      if (!h.id) h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      var li = document.createElement("li");
      if (h.tagName === "H3") li.className = "sub";
      var a = document.createElement("a");
      a.href = "#" + h.id; a.textContent = h.textContent;
      li.appendChild(a); ul.appendChild(li); links.push([h, a]);
    });
    toc.appendChild(ul);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            links.forEach(function (p) { p[1].classList.toggle("active", p[0] === e.target); });
          }
        });
      }, { rootMargin: "-15% 0px -75% 0px" });
      links.forEach(function (p) { io.observe(p[0]); });
    }
  }
})();
