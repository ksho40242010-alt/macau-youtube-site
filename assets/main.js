/* 全站互動與渲染 */
(function () {
  /* ---------- 主題 ---------- */
  const savedTheme = localStorage.getItem("macau-theme");
  if (savedTheme === "dark") document.documentElement.setAttribute("data-theme", "dark");

  window.toggleTheme = function () {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = cur === "dark" ? "light" : "dark";
    if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("macau-theme", next);
    document.querySelectorAll("[data-theme-label]").forEach(function (el) {
      el.textContent = next === "dark" ? "☀" : "☾";
    });
  };
  document.querySelectorAll("[data-theme-label]").forEach(function (el) {
    el.textContent = savedTheme === "dark" ? "☀" : "☾";
  });

  /* ---------- 訂閱狀態 ---------- */
  const isSub = () => localStorage.getItem("macau-sub") === "1";
  function paintSub() {
    document.querySelectorAll("[data-sub-btn]").forEach(function (b) {
      const on = isSub();
      b.classList.toggle("on", on);
      b.textContent = on ? "已訂閱 🔔" : "訂閱";
      if (b.dataset.subCount) b.dataset.subOrigin = b.dataset.subOrigin || b.dataset.subCount;
      if (b.dataset.subCount && !on) b.dataset.subCount = b.dataset.subOrigin;
    });
    document.querySelectorAll("[data-sub-count]").forEach(function (el) {
      el.textContent = "128 萬";
    });
  }
  window.toggleSub = function () {
    localStorage.setItem("macau-sub", isSub() ? "0" : "1");
    paintSub();
  };
  document.querySelectorAll("[data-sub-btn]").forEach(function (b) {
    b.addEventListener("click", window.toggleSub);
  });
  paintSub();

  /* ---------- 影片卡片 ---------- */
  function cardHTML(v) {
    return (
      '<a class="card" href="watch.html?v=' + v.id + '">' +
        '<div class="thumb">' +
          '<img src="' + v.poster + '" alt="' + v.title + '" loading="lazy">' +
          '<span class="dur">' + v.dur + "</span>" +
          '<span class="play"><i>▶</i></span>' +
        "</div>" +
        '<div class="card-row">' +
          '<div class="av">澳</div>' +
          "<div>" +
            '<div class="card-title">' + v.title + "</div>" +
            '<div class="card-meta">澳門 Macau 頻道</div>' +
            '<div class="card-meta">' + v.views + " 次觀看" + '<span class="dot">·</span>' + v.date + "</div>" +
          "</div>" +
        "</div>" +
      "</a>"
    );
  }
  function sideHTML(v) {
    return (
      '<a class="side-card" href="watch.html?v=' + v.id + '">' +
        '<div class="t"><img src="' + v.poster + '" alt="' + v.title + '" loading="lazy"><span class="dur">' + v.dur + "</span></div>" +
        "<div>" +
          "<h5>" + v.title + "</h5>" +
          "<p>澳門 Macau 頻道</p>" +
          "<p>" + v.views + " 次觀看 · " + v.date + "</p>" +
        "</div>" +
      "</a>"
    );
  }

  document.querySelectorAll("[data-grid]").forEach(function (el) {
    const limit = parseInt(el.dataset.limit || "99", 10);
    const cat = el.dataset.cat;
    const list = VIDEOS.filter(function (v) { return !cat || v.cat === cat; }).slice(0, limit);
    el.innerHTML = list.map(cardHTML).join("");
  });

  /* ---------- 播放清單 ---------- */
  document.querySelectorAll("[data-playlists]").forEach(function (el) {
    el.innerHTML = PLAYLISTS.map(function (p) {
      return (
        '<a class="pl-row" href="videos.html">' +
          '<div class="cover"><img src="' + p.cover + '" alt="' + p.title + '" loading="lazy"><span class="cnt">' + p.count + "</span></div>" +
          '<div class="info"><h4>' + p.title + "</h4><p>" + p.desc + '</p><span class="go">查看完整播放清單 ›</span></div>' +
        "</a>"
      );
    }).join("");
  });

  /* ---------- 影片列表頁：分類與搜尋 ---------- */
  const gridEl = document.querySelector("[data-all-grid]");
  if (gridEl) {
    const params = new URLSearchParams(location.search);
    let activeCat = "全部";
    let q = (params.get("q") || "").trim();
    const searchInput = document.querySelector("[data-search-input]");
    if (searchInput && q) searchInput.value = q;

    function paint() {
      let list = VIDEOS;
      if (activeCat !== "全部") list = list.filter(function (v) { return v.cat === activeCat; });
      if (q) {
        const k = q.toLowerCase();
        list = list.filter(function (v) {
          return (v.title + v.cat + v.short + v.tags.join("")).toLowerCase().indexOf(k) >= 0;
        });
      }
      gridEl.innerHTML = list.length
        ? list.map(cardHTML).join("")
        : '<p style="color:var(--muted);padding:40px 0">找不到符合「' + q + '」的影片，換個關鍵字試試。</p>';
      const counter = document.querySelector("[data-count]");
      if (counter) counter.textContent = "共 " + list.length + " 部影片";
      document.querySelectorAll("[data-cat]").forEach(function (b) {
        b.classList.toggle("active", b.dataset.cat === activeCat);
      });
    }
    document.querySelectorAll("[data-cat]").forEach(function (b) {
      b.addEventListener("click", function () { activeCat = b.dataset.cat; paint(); });
    });
    if (searchInput) {
      searchInput.addEventListener("input", function () { q = searchInput.value.trim(); paint(); });
    }
    paint();
  }

  /* ---------- 播放頁 ---------- */
  const watchRoot = document.querySelector("[data-watch]");
  if (watchRoot) {
    const params = new URLSearchParams(location.search);
    const id = params.get("v");
    const v = VIDEOS.filter(function (x) { return x.id === id; })[0] || VIDEOS[0];
    document.title = v.title + " | 澳門 Macau 頻道";
    document.querySelector("[data-w-title]").textContent = v.title;
    document.querySelector("[data-w-views]").textContent = v.views + " 次觀看";
    document.querySelector("[data-w-date]").textContent = v.date;
    document.querySelector("[data-w-cat]").textContent = "#" + v.cat;
    document.querySelector("[data-w-poster]").src = v.poster;
    document.querySelector("[data-w-poster]").alt = v.title;
    document.querySelector("[data-w-likes]").textContent = v.likes;
    document.querySelector("[data-w-cmt]").textContent = v.comments;
    document.querySelector("[data-w-desc]").innerHTML =
      v.desc.join("<br><br>") +
      '<br><br><span class="hl">章節</span><br>' +
      v.chapters.join("<br>") +
      '<br><br><span class="muted">' +
      v.tags.map(function (t) { return "#" + t; }).join(" ") +
      "</span>";

    const side = document.querySelector("[data-side]");
    side.innerHTML = VIDEOS.filter(function (x) { return x.id !== v.id; }).map(sideHTML).join("");

    document.querySelector("[data-like]").addEventListener("click", function () {
      const on = this.classList.toggle("on");
      this.innerHTML = "👍 <span>" + (on ? "已讚" : v.likes) + "</span>";
    });
  }

  /* ---------- 搜尋框：Enter 跳轉 ---------- */
  document.querySelectorAll("[data-search-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      const input = f.querySelector("input");
      const k = input.value.trim();
      location.href = "videos.html" + (k ? "?q=" + encodeURIComponent(k) : "");
    });
  });
})();
