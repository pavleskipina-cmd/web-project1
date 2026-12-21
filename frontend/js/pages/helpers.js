(function (window, document) {
  "use strict";

  function getElement(id) {
    return document.getElementById(id);
  }

  window.FitPulsePageUtils = {
    escapeHtml: function (value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "\"": "&quot;",
          "'": "&#39;"
        }[character];
      });
    },

    showMessage: function (id, message, type) {
      var element = getElement(id);
      if (!element) {
        return;
      }
      element.textContent = message || "";
      element.className = "alert alert-" + (type || "danger");
      element.hidden = !message;
    },

    showEmptyRow: function (id, columnCount, message) {
      var body = getElement(id);
      if (body) {
        body.innerHTML = "<tr><td colspan=\"" + columnCount + "\" class=\"text-muted\">" +
          this.escapeHtml(message) + "</td></tr>";
      }
    },

    setBusy: function (id, busy, busyText, idleText) {
      var button = getElement(id);
      if (!button) {
        return;
      }
      if (busy && typeof idleText !== "undefined") {
        button.dataset.idleText = idleText;
      } else if (typeof button.dataset.idleText === "undefined") {
        button.dataset.idleText = idleText || button.textContent;
      }
      button.disabled = !!busy;
      button.textContent = busy ? busyText : button.dataset.idleText;
    },

    today: function () {
      var date = new Date();
      return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");
    },

    number: function (value) {
      var number = Number(value);
      return Number.isFinite(number) ? number : 0;
    },

    externalImageUrl: function (value) {
      try {
        var url = new URL(value);
        return url.protocol === "https:" ? url.href : "";
      } catch (error) {
        return "";
      }
    }
  };
}(window, document));
