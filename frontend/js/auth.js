(function (window) {
  "use strict";

  var Auth = {
    saveToken: function (token) {
      window.localStorage.setItem(Constants.TOKEN_KEY, token);
    },

    getToken: function () {
      return window.localStorage.getItem(Constants.TOKEN_KEY);
    },

    clear: function () {
      window.localStorage.removeItem(Constants.TOKEN_KEY);
    },

    getUser: function () {
      var token = this.getToken();
      if (!token) {
        return null;
      }

      try {
        var segments = token.split(".");
        if (segments.length !== 3) {
          throw new Error("Invalid token format.");
        }

        var encodedPayload = segments[1].replace(/-/g, "+").replace(/_/g, "/");
        while (encodedPayload.length % 4) {
          encodedPayload += "=";
        }

        var binaryPayload = window.atob(encodedPayload);
        var encodedCharacters = Array.prototype.map.call(binaryPayload, function (character) {
          return "%" + character.charCodeAt(0).toString(16).padStart(2, "0");
        }).join("");
        var payload = JSON.parse(decodeURIComponent(encodedCharacters));

        if (!payload || typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) {
          this.clear();
          return null;
        }

        if (!payload.user || typeof payload.user !== "object") {
          this.clear();
          return null;
        }

        return payload.user;
      } catch (error) {
        this.clear();
        return null;
      }
    },

    isLoggedIn: function () {
      return this.getUser() !== null;
    },

    isAdmin: function () {
      var user = this.getUser();
      return !!user && user.role === Constants.ADMIN_ROLE;
    },

    logout: function () {
      this.clear();
      window.location.hash = "#login";
    }
  };

  window.Auth = Auth;
}(window));
