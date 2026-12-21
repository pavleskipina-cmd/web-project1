(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;
  var workouts = [];

  function resetForm() {
    var form = document.getElementById("workoutForm");
    if (form) {
      form.reset();
    }
    document.getElementById("workoutId").value = "";
    document.getElementById("workoutFormTitle").textContent = "Add workout";
    document.getElementById("workoutSubmit").textContent = "Save workout";
    document.getElementById("workoutCancel").hidden = true;
    pageUtils.showMessage("workoutError", "");
  }

  function render() {
    var body = document.getElementById("workoutsTableBody");
    if (!workouts.length) {
      pageUtils.showEmptyRow("workoutsTableBody", 4, "No workouts found. Add your first workout above.");
      return;
    }
    body.innerHTML = workouts.map(function (workout) {
      return "<tr><td class=\"fw-bold\">" + pageUtils.escapeHtml(workout.title) +
        "</td><td>" + pageUtils.escapeHtml(workout.category) +
        "</td><td>" + pageUtils.escapeHtml(workout.description || "") +
        "</td><td class=\"text-end text-nowrap\">" +
        "<button type=\"button\" class=\"btn btn-sm btn-outline-primary me-1\" data-action=\"edit\" data-id=\"" +
        pageUtils.escapeHtml(workout.id) + "\">Edit</button>" +
        "<button type=\"button\" class=\"btn btn-sm btn-outline-danger\" data-action=\"delete\" data-id=\"" +
        pageUtils.escapeHtml(workout.id) + "\">Delete</button></td></tr>";
    }).join("");
  }

  function load() {
    pageUtils.showMessage("workoutsLoadError", "");
    RestClient.request("GET", "workouts", undefined, function (response) {
      workouts = Array.isArray(response) ? response : [];
      render();
    }, function (message) {
      workouts = [];
      pageUtils.showEmptyRow("workoutsTableBody", 4, "Workout list unavailable.");
      pageUtils.showMessage("workoutsLoadError", message);
    });
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.workouts = {
    onReady: function () {
      $(document).off(".fitpulseWorkouts")
        .on("click.fitpulseWorkouts", "#showWorkoutForm", function () {
          document.getElementById("workoutTitle").focus();
        })
        .on("click.fitpulseWorkouts", "#workoutCancel", resetForm)
        .on("submit.fitpulseWorkouts", "#workoutForm", function (event) {
          event.preventDefault();
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }

          var id = document.getElementById("workoutId").value;
          var payload = {
            title: document.getElementById("workoutTitle").value.trim(),
            category: document.getElementById("workoutCategory").value.trim(),
            description: document.getElementById("workoutDescription").value.trim()
          };
          var method = id ? "PUT" : "POST";
          var endpoint = id ? "workouts/" + encodeURIComponent(id) : "workouts";
          pageUtils.showMessage("workoutError", "");
          pageUtils.setBusy("workoutSubmit", true, "Saving...", id ? "Save changes" : "Save workout");
          RestClient.request(method, endpoint, payload, function () {
            pageUtils.setBusy("workoutSubmit", false);
            resetForm();
            load();
          }, function (message) {
            pageUtils.setBusy("workoutSubmit", false);
            pageUtils.showMessage("workoutError", message);
          });
        })
        .on("click.fitpulseWorkouts", "#workoutsTableBody [data-action]", function () {
          var id = this.getAttribute("data-id");
          var action = this.getAttribute("data-action");
          var workout = workouts.find(function (item) {
            return String(item.id) === id;
          });
          if (!workout) {
            return;
          }

          if (action === "edit") {
            document.getElementById("workoutId").value = workout.id;
            document.getElementById("workoutTitle").value = workout.title || "";
            document.getElementById("workoutCategory").value = workout.category || "";
            document.getElementById("workoutDescription").value = workout.description || "";
            document.getElementById("workoutFormTitle").textContent = "Edit workout";
            document.getElementById("workoutSubmit").textContent = "Save changes";
            document.getElementById("workoutCancel").hidden = false;
            document.getElementById("workoutTitle").focus();
            return;
          }

          if (action === "delete" && window.confirm("Delete this workout?")) {
            pageUtils.showMessage("workoutError", "");
            RestClient.request("DELETE", "workouts/" + encodeURIComponent(id), undefined, load, function (message) {
              pageUtils.showMessage("workoutError", message);
            });
          }
        });
      load();
    }
  };
}(window, document, jQuery));
