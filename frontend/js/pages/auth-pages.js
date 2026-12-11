(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;

  function completeAuthentication(response) {
    if (!response || !response.token || !response.user) {
      return false;
    }
    Auth.saveToken(response.token);
    if (window.FitPulseApp) {
      window.FitPulseApp.setCurrentUser(response.user);
    }
    window.location.hash = "#dashboard";
    return true;
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.login = {
    onReady: function () {
      $(document).off("submit.fitpulseLogin").on("submit.fitpulseLogin", "#loginForm", function (event) {
        event.preventDefault();
        if (!this.checkValidity()) {
          this.reportValidity();
          return;
        }

        pageUtils.showMessage("loginError", "");
        pageUtils.setBusy("loginSubmit", true, "Signing in...");
        RestClient.request("POST", "auth/login", {
          email: document.getElementById("loginEmail").value.trim(),
          password: document.getElementById("loginPassword").value
        }, function (response) {
          pageUtils.setBusy("loginSubmit", false);
          if (!completeAuthentication(response)) {
            pageUtils.showMessage("loginError", "The server returned an invalid login response.");
          }
        }, function (message) {
          pageUtils.setBusy("loginSubmit", false);
          pageUtils.showMessage("loginError", message);
        });
      });
    }
  };

  window.FitPulsePages.register = {
    onReady: function () {
      $(document).off("submit.fitpulseRegister").on("submit.fitpulseRegister", "#registerForm", function (event) {
        event.preventDefault();
        if (!this.checkValidity()) {
          this.reportValidity();
          return;
        }

        var password = document.getElementById("registerPassword").value;
        var confirmation = document.getElementById("registerPasswordConfirmation").value;
        if (password !== confirmation) {
          pageUtils.showMessage("registerError", "Passwords do not match.");
          return;
        }

        pageUtils.showMessage("registerError", "");
        pageUtils.setBusy("registerSubmit", true, "Creating account...");
        RestClient.request("POST", "auth/register", {
          name: document.getElementById("registerName").value.trim(),
          email: document.getElementById("registerEmail").value.trim(),
          password: password
        }, function (response) {
          pageUtils.setBusy("registerSubmit", false);
          if (!completeAuthentication(response)) {
            pageUtils.showMessage("registerError", "The server returned an invalid registration response.");
          }
        }, function (message) {
          pageUtils.setBusy("registerSubmit", false);
          pageUtils.showMessage("registerError", message);
        });
      });
    }
  };
}(window, document, jQuery));
