(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;

  function displayUser(user) {
    document.getElementById("profileDisplayName").textContent = user.name || "";
    document.getElementById("profileDisplayEmail").textContent = user.email || "";
    document.getElementById("profileName").value = user.name || "";
    document.getElementById("profileEmail").value = user.email || "";
    if (window.FitPulseApp) {
      window.FitPulseApp.setCurrentUser(user);
    }
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.profile = {
    onReady: function () {
      $(document).off(".fitpulseProfile")
        .on("submit.fitpulseProfile", "#profileForm", function (event) {
          event.preventDefault();
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }

          pageUtils.showMessage("profileError", "");
          pageUtils.showMessage("profileSuccess", "");
          pageUtils.setBusy("profileSubmit", true, "Saving...");
          RestClient.request("PUT", "auth/me", {
            name: document.getElementById("profileName").value.trim(),
            email: document.getElementById("profileEmail").value.trim()
          }, function (user) {
            pageUtils.setBusy("profileSubmit", false);
            displayUser(user);
            pageUtils.showMessage("profileSuccess", "Profile updated successfully.", "success");
          }, function (message) {
            pageUtils.setBusy("profileSubmit", false);
            pageUtils.showMessage("profileError", message);
          });
        });

      pageUtils.showMessage("profileError", "");
      pageUtils.showMessage("profileSuccess", "");
      RestClient.request("GET", "auth/me", undefined, displayUser, function (message) {
        pageUtils.showMessage("profileError", message);
        document.getElementById("profileDisplayName").textContent = "";
      });
    }
  };
}(window, document, jQuery));
