(function ($, window, document) {
  "use strict";

  $(function () {
    var standaloneRoutes = ["login", "register", "forgot-password", "admin"];
    var publicRoutes = ["login", "register", "forgot-password"];
    var protectedRoutes = ["dashboard", "workouts", "exercises", "nutrition", "reviews", "profile"];

    function currentRoute() {
      return window.location.hash.substring(1) || "dashboard";
    }

    function updateAuthState() {
      var user = Auth.getUser();
      var isAdmin = !!user && user.role === Constants.ADMIN_ROLE;
      var isUser = !!user && user.role === Constants.USER_ROLE;

      document.body.classList.toggle("role-admin", isAdmin);
      document.body.classList.toggle("role-user", isUser);

      document.querySelectorAll("[data-auth-only]").forEach(function (element) {
        element.hidden = !user;
      });

      document.querySelectorAll("[data-guest-only]").forEach(function (element) {
        element.hidden = !!user;
      });

      document.querySelectorAll("[data-role-only]").forEach(function (element) {
        element.hidden = !user || user.role !== element.getAttribute("data-role-only");
      });

      var userDisplayName = document.getElementById("userDisplayName");
      if (userDisplayName) {
        userDisplayName.textContent = user ? (user.name || user.email || "Account") : "Guest";
      }
    }

    function guardRoute() {
      var routeName = currentRoute();

      if (protectedRoutes.indexOf(routeName) !== -1 && !Auth.isLoggedIn()) {
        window.location.hash = "#login";
        return false;
      }

      if (routeName === "admin" && !Auth.isAdmin()) {
        window.location.hash = Auth.isLoggedIn() ? "#dashboard" : "#login";
        return false;
      }

      return publicRoutes.indexOf(routeName) !== -1 ||
        protectedRoutes.indexOf(routeName) !== -1 ||
        routeName === "admin";
    }

    function updateRouteState() {
      updateAuthState();

      if (!guardRoute()) {
        return;
      }

      var routeName = currentRoute();
      document.body.classList.toggle("standalone-route", standaloneRoutes.indexOf(routeName) !== -1);

      document.querySelectorAll(".sidebar .nav-link").forEach(function (link) {
        var isActive = link.getAttribute("href") === "#" + routeName;
        link.classList.toggle("active", isActive);

        var navItem = link.closest(".nav-item");
        if (navItem) {
          navItem.classList.toggle("active", isActive);
        }
      });
    }

    var app = $.spapp({
      templateDir: "views/",
      defaultView: "#dashboard"
    });

    window.addEventListener("hashchange", updateRouteState);
    document.addEventListener("click", function (event) {
      var logoutLink = event.target.closest("#logoutLink");
      if (logoutLink) {
        event.preventDefault();
        Auth.logout();
      }
    });

    updateRouteState();
    app.run();
  });
}(jQuery, window, document));
