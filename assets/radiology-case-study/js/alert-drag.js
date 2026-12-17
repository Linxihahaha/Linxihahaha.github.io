(function () {
  var SIZES = "(max-width: 760px) calc((100vw - 32px) * 0.7352), (max-width: 1100px) calc((100vw - 80px) * 0.7352), (max-width: 1440px) calc((100vw - 128px) * 0.7352), 965px";
  var SRC = {
    en: {
      light: { src: "/assets/radiology-case-study/alert-compare/light-eng.webp", srcset: "/assets/radiology-case-study/alert-compare/light-eng-640.webp 640w, /assets/radiology-case-study/alert-compare/light-eng.webp 1920w", w: 1920, h: 1200 },
      dark: { src: "/assets/radiology-case-study/alert-compare/dark-eng.webp", srcset: "/assets/radiology-case-study/alert-compare/dark-eng-640.webp 640w, /assets/radiology-case-study/alert-compare/dark-eng.webp 1920w", w: 1920, h: 1200 },
      label: "Drag to reveal light or dark alert history"
    },
    zh: {
      light: { src: "/assets/radiology-case-study/alert-compare/light-chn.webp", srcset: "/assets/radiology-case-study/alert-compare/light-chn-640.webp 640w, /assets/radiology-case-study/alert-compare/light-chn.webp 1924w", w: 1924, h: 1200 },
      dark: { src: "/assets/radiology-case-study/alert-compare/dark-chn.webp", srcset: "/assets/radiology-case-study/alert-compare/dark-chn-640.webp 640w, /assets/radiology-case-study/alert-compare/dark-chn.webp 1924w", w: 1924, h: 1200 },
      label: "拖动查看浅色或深色预警"
    }
  };

  function init(root) {
    var copy = SRC[root.getAttribute("data-alert-drag") === "zh" ? "zh" : "en"];
    var tag = root.querySelector(".eq-tag");
    function imgTag(spec) {
      return '<img alt="" decoding="async" width="' + spec.w + '" height="' + spec.h + '" sizes="' + SIZES + '" srcset="' + spec.srcset + '" src="' + spec.src + '">';
    }

    root.innerHTML =
      '<div class="ad-slider" style="--pos:46%">' +
        '<div class="ad-layer ad-light">' + imgTag(copy.light) + '</div>' +
        '<div class="ad-layer ad-dark">' + imgTag(copy.dark) + '</div>' +
        '<div class="ad-stroke" aria-hidden="true"></div>' +
        '<button type="button" class="ad-handle" aria-label="' + copy.label + '" title="' + copy.label + '">' +
          '<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M7 1 2 7l5 6M15 1l5 6-5 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "</button></div>";
    if (tag) root.appendChild(tag);

    var slider = root.querySelector(".ad-slider");
    var handle = root.querySelector(".ad-handle");
    var dragging = false;

    function setPos(clientX) {
      var rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      var ratio = (clientX - rect.left) / rect.width;
      if (ratio < 0) ratio = 0;
      if (ratio > 1) ratio = 1;
      slider.style.setProperty("--pos", (ratio * 100).toFixed(2) + "%");
    }

    handle.addEventListener("pointerdown", function (event) {
      dragging = true;
      handle.setPointerCapture(event.pointerId);
      setPos(event.clientX);
      event.preventDefault();
    });
    window.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      setPos(event.clientX);
    });
    function endDrag() { dragging = false; }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    handle.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      var current = parseFloat(slider.style.getPropertyValue("--pos")) || 48;
      var next = current + (event.key === "ArrowRight" ? 4 : -4);
      if (next < 0) next = 0;
      if (next > 100) next = 100;
      slider.style.setProperty("--pos", next + "%");
    });
  }

  document.querySelectorAll("[data-alert-drag]").forEach(init);
})();
