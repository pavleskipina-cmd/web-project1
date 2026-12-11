(function (window) {
  "use strict";

  var pathname = window.location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  var frontendMatch = pathname.match(/^(.*)\/frontend(?:\/.*)?$/);
  var projectPath = frontendMatch ? frontendMatch[1] : pathname;

  window.Constants = {
    API_BASE_URL: window.location.origin + projectPath + "/backend/index.php",
    ADMIN_ROLE: "admin",
    USER_ROLE: "user",
    TOKEN_KEY: "fitpulse_token"
  };
}(window));
