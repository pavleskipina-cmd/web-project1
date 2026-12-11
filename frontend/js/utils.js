(function (window, document) {
  "use strict";

  function getToastContainer() {
    var container = document.getElementById("fitpulse-toast-container");
    if (container) {
      return container;
    }

    container = document.createElement("div");
    container.id = "fitpulse-toast-container";
    container.className = "toast-container position-fixed top-0 end-0 p-3";
    container.setAttribute("aria-live", "assertive");
    container.setAttribute("aria-atomic", "true");
    document.body.appendChild(container);
    return container;
  }

  window.Utils = {
    showToast: function (message) {
      var toast = document.createElement("div");
      toast.className = "toast text-bg-danger border-0";
      toast.setAttribute("role", "alert");
      toast.setAttribute("aria-live", "assertive");
      toast.setAttribute("aria-atomic", "true");

      var content = document.createElement("div");
      content.className = "d-flex";

      var body = document.createElement("div");
      body.className = "toast-body";
      body.textContent = message;

      var closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "btn-close btn-close-white me-2 m-auto";
      closeButton.setAttribute("data-bs-dismiss", "toast");
      closeButton.setAttribute("aria-label", "Close");

      content.appendChild(body);
      content.appendChild(closeButton);
      toast.appendChild(content);
      getToastContainer().appendChild(toast);

      var toastInstance = bootstrap.Toast.getOrCreateInstance(toast, { delay: 5000 });
      toast.addEventListener("hidden.bs.toast", function () {
        toast.remove();
      });
      toastInstance.show();
    }
  };
}(window, document));
