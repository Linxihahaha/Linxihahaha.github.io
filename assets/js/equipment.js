(function () {
  'use strict';

  var STEP = 2;
  var MIN = 0;
  var MAX = 100;

  function clamp(n) {
    return Math.min(MAX, Math.max(MIN, n));
  }

  function parseInitial(el) {
    var raw = el.getAttribute('data-initial');
    if (raw == null || raw === '') return 50;
    var n = Number(raw);
    return Number.isFinite(n) ? clamp(n) : 50;
  }

  function setPosition(root, handle, pct, commit) {
    var value = clamp(pct);
    root.style.setProperty('--eq-compare-pct', value + '%');
    if (commit) {
      handle.setAttribute('aria-valuenow', String(Math.round(value)));
    }
  }

  function bindCompare(root) {
    var handle = root.querySelector('.eq-theme-compare__handle');
    if (!handle) return;

    var dragging = false;
    var rect = null;
    var pendingX = 0;
    var frame = 0;

    setPosition(root, handle, parseInitial(root), true);

    function positionFromClientX(clientX, commit) {
      if (!rect || !rect.width) rect = root.getBoundingClientRect();
      var pct = ((clientX - rect.left) / rect.width) * 100;
      setPosition(root, handle, pct, commit);
    }

    function queueMove(clientX) {
      pendingX = clientX;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        positionFromClientX(pendingX, false);
      });
    }

    function onPointerDown(e) {
      if (e.button !== 0 && e.type === 'pointerdown') return;
      dragging = true;
      rect = root.getBoundingClientRect();
      root.classList.add('is-dragging');
      if (root.setPointerCapture && e.pointerId != null) {
        try {
          root.setPointerCapture(e.pointerId);
        } catch (_err) {
          /* ignore */
        }
      }
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      positionFromClientX(e.clientX, false);
      e.preventDefault();
    }

    function onPointerMove(e) {
      if (!dragging) return;
      queueMove(e.clientX);
    }

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-dragging');
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      positionFromClientX(e.clientX, true);
      rect = null;
      if (root.releasePointerCapture && e.pointerId != null) {
        try {
          root.releasePointerCapture(e.pointerId);
        } catch (_err) {
          /* ignore */
        }
      }
    }

    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    root.addEventListener('click', function (e) {
      if (e.target === handle || handle.contains(e.target)) return;
      rect = root.getBoundingClientRect();
      positionFromClientX(e.clientX, true);
      rect = null;
    });

    handle.addEventListener('keydown', function (e) {
      var current = Number(handle.getAttribute('aria-valuenow')) || 50;
      var next = current;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        next = current - STEP;
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        next = current + STEP;
      } else if (e.key === 'Home') {
        next = MIN;
      } else if (e.key === 'End') {
        next = MAX;
      } else {
        return;
      }
      e.preventDefault();
      setPosition(root, handle, next, true);
    });
  }

  function init() {
    var nodes = document.querySelectorAll('[data-theme-compare]');
    for (var i = 0; i < nodes.length; i++) {
      bindCompare(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();