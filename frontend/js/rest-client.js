(function (window, $) {
  "use strict";

  function getErrorMessage(xhr) {
    if (xhr.status === 0) {
      return "Cannot reach the server";
    }

    if (xhr.responseJSON) {
      return xhr.responseJSON.error || xhr.responseJSON.message || "Request failed.";
    }

    return "Request failed.";
  }

  function isPublicAuthEndpoint(endpoint) {
    return /(?:^|\/)auth\/(?:login|register)(?:$|[?#])/.test(endpoint);
  }

  var RestClient = {
    request: function (method, endpoint, data, onSuccess, onError) {
      var url = /^https?:\/\//i.test(endpoint)
        ? endpoint
        : Constants.API_BASE_URL + "/" + endpoint.replace(/^\/+/, "");

      return $.ajax({
        url: url,
        method: method,
        contentType: "application/json",
        dataType: "json",
        data: typeof data === "undefined" ? undefined : JSON.stringify(data),
        processData: false,
        beforeSend: function (xhr) {
          var token = Auth.getToken();
          if (token) {
            xhr.setRequestHeader("Authorization", "Bearer " + token);
          }
        },
        success: function (response) {
          if (typeof onSuccess === "function") {
            onSuccess(response);
          }
        },
        error: function (xhr) {
          var message = getErrorMessage(xhr);

          if (xhr.status === 401 && !isPublicAuthEndpoint(endpoint)) {
            Auth.clear();
            if (window.FitPulseApp) {
              window.FitPulseApp.setCurrentUser(null);
            }
            window.location.hash = "#login";
          }

          if (xhr.status === 403 && window.Utils) {
            window.Utils.showToast("You do not have permission to do this.");
          }

          if (typeof onError === "function") {
            onError(message, xhr);
          }
        }
      });
    }
  };

  window.RestClient = RestClient;
}(window, jQuery));
