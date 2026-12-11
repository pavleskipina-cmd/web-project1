(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;
  var users = [];

  function resetForm() {
    var form = document.getElementById("adminUserForm");
    if (form) {
      form.reset();
    }
    document.getElementById("adminUserId").value = "";
    document.getElementById("adminUserPassword").required = true;
    document.getElementById("adminUserPasswordField").hidden = false;
    document.getElementById("adminUserRole").disabled = false;
    document.getElementById("adminUserFormTitle").textContent = "Add user";
    document.getElementById("adminUserSubmit").textContent = "Create user";
    document.getElementById("adminUserCancel").hidden = true;
    pageUtils.showMessage("adminUserError", "");
  }

  function renderUsers() {
    var body = document.getElementById("usersTableBody");
    var currentUser = Auth.getUser();
    if (!users.length) {
      pageUtils.showEmptyRow("usersTableBody", 5, "No users found.");
      return;
    }

    body.innerHTML = users.map(function (user) {
      var isCurrentUser = currentUser && String(currentUser.id) === String(user.id);
      var deleteButton = isCurrentUser
        ? "<button type=\"button\" class=\"btn btn-sm btn-outline-danger\" disabled title=\"You cannot delete your own account\">Delete</button>"
        : "<button type=\"button\" class=\"btn btn-sm btn-outline-danger\" data-action=\"delete\" data-id=\"" +
          pageUtils.escapeHtml(user.id) + "\">Delete</button>";
      var roleClass = user.role === Constants.ADMIN_ROLE ? "bg-danger" : "bg-primary";
      return "<tr><td>" + pageUtils.escapeHtml(user.id) +
        "</td><td class=\"fw-bold\">" + pageUtils.escapeHtml(user.name) +
        "</td><td>" + pageUtils.escapeHtml(user.email) +
        "</td><td><span class=\"badge " + roleClass + "\">" + pageUtils.escapeHtml(user.role) +
        "</span></td><td class=\"text-end text-nowrap\">" +
        "<button type=\"button\" class=\"btn btn-sm btn-outline-primary me-1\" data-action=\"edit\" data-id=\"" +
        pageUtils.escapeHtml(user.id) + "\">Edit</button>" + deleteButton + "</td></tr>";
    }).join("");
  }

  function loadUsers() {
    pageUtils.showMessage("usersLoadError", "");
    RestClient.request("GET", "users", undefined, function (response) {
      users = Array.isArray(response) ? response : [];
      renderUsers();
    }, function (message) {
      users = [];
      pageUtils.showEmptyRow("usersTableBody", 5, "User list unavailable.");
      pageUtils.showMessage("usersLoadError", message);
    });
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.admin = {
    onReady: function () {
      if (!Auth.isAdmin()) {
        return;
      }

      $(document).off(".fitpulseAdmin")
        .on("click.fitpulseAdmin", "#adminUserCancel", resetForm)
        .on("submit.fitpulseAdmin", "#adminUserForm", function (event) {
          event.preventDefault();
          if (!Auth.isAdmin()) {
            return;
          }
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }

          var id = document.getElementById("adminUserId").value;
          var payload = {
            name: document.getElementById("adminUserName").value.trim(),
            email: document.getElementById("adminUserEmail").value.trim()
          };
          if (!id) {
            payload.password = document.getElementById("adminUserPassword").value;
            payload.role = document.getElementById("adminUserRole").value;
          } else {
            var currentUser = Auth.getUser();
            if (!currentUser || String(currentUser.id) !== id) {
              payload.role = document.getElementById("adminUserRole").value;
            }
          }

          var method = id ? "PUT" : "POST";
          var endpoint = id ? "users/" + encodeURIComponent(id) : "users";
          pageUtils.showMessage("adminUserError", "");
          pageUtils.setBusy("adminUserSubmit", true, "Saving...", id ? "Save changes" : "Create user");
          RestClient.request(method, endpoint, payload, function () {
            pageUtils.setBusy("adminUserSubmit", false);
            resetForm();
            loadUsers();
          }, function (message) {
            pageUtils.setBusy("adminUserSubmit", false);
            pageUtils.showMessage("adminUserError", message);
          });
        })
        .on("click.fitpulseAdmin", "#usersTableBody [data-action]", function () {
          if (!Auth.isAdmin()) {
            return;
          }
          var id = this.getAttribute("data-id");
          var action = this.getAttribute("data-action");
          var user = users.find(function (item) {
            return String(item.id) === id;
          });
          if (!user) {
            return;
          }

          if (action === "edit") {
            document.getElementById("adminUserId").value = user.id;
            document.getElementById("adminUserName").value = user.name || "";
            document.getElementById("adminUserEmail").value = user.email || "";
            document.getElementById("adminUserRole").value = user.role;
            document.getElementById("adminUserPassword").value = "";
            document.getElementById("adminUserPassword").required = false;
            document.getElementById("adminUserPasswordField").hidden = true;
            var currentUser = Auth.getUser();
            document.getElementById("adminUserRole").disabled =
              !!currentUser && String(currentUser.id) === String(user.id);
            document.getElementById("adminUserFormTitle").textContent = "Edit user";
            document.getElementById("adminUserSubmit").textContent = "Save changes";
            document.getElementById("adminUserCancel").hidden = false;
            document.getElementById("adminUserName").focus();
            return;
          }

          var currentUser = Auth.getUser();
          if (action === "delete" && (!currentUser || String(currentUser.id) !== id) &&
              window.confirm("Delete this user?")) {
            pageUtils.showMessage("usersLoadError", "");
            RestClient.request("DELETE", "users/" + encodeURIComponent(id), undefined, loadUsers, function (message) {
              pageUtils.showMessage("usersLoadError", message);
            });
          }
        });

      resetForm();
      loadUsers();
    }
  };
}(window, document, jQuery));
