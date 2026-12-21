(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;
  var exercises = [];
  var workouts = [];

  function resetForm() {
    var form = document.getElementById("exerciseForm");
    if (form) {
      form.reset();
    }
    document.getElementById("exerciseId").value = "";
    document.getElementById("exerciseFormTitle").textContent = "Add exercise";
    document.getElementById("exerciseSubmit").textContent = "Save exercise";
    document.getElementById("exerciseCancel").hidden = true;
    pageUtils.showMessage("exerciseError", "");
  }

  function workoutName(workoutId) {
    var workout = workouts.find(function (item) {
      return String(item.id) === String(workoutId);
    });
    return workout ? workout.title : "Workout #" + workoutId;
  }

  function render() {
    var body = document.getElementById("exercisesTableBody");
    if (!exercises.length) {
      pageUtils.showEmptyRow("exercisesTableBody", 6, "No exercises found.");
      return;
    }

    body.innerHTML = exercises.map(function (exercise) {
      var actions = Auth.isAdmin()
        ? "<button type=\"button\" class=\"btn btn-sm btn-outline-primary me-1\" data-action=\"edit\" data-id=\"" +
          pageUtils.escapeHtml(exercise.id) + "\">Edit</button>" +
          "<button type=\"button\" class=\"btn btn-sm btn-outline-danger\" data-action=\"delete\" data-id=\"" +
          pageUtils.escapeHtml(exercise.id) + "\">Delete</button>"
        : "";
      return "<tr><td class=\"fw-bold\">" + pageUtils.escapeHtml(exercise.name) +
        "</td><td>" + pageUtils.escapeHtml(exercise.muscle_group) +
        "</td><td>" + pageUtils.escapeHtml(exercise.default_sets) +
        "</td><td>" + pageUtils.escapeHtml(exercise.default_reps) +
        "</td><td>" + pageUtils.escapeHtml(workoutName(exercise.workout_id)) +
        "</td><td class=\"text-end text-nowrap\">" + actions + "</td></tr>";
    }).join("");
  }

  function loadWorkouts() {
    RestClient.request("GET", "workouts", undefined, function (response) {
      workouts = Array.isArray(response) ? response : [];
      var select = document.getElementById("exerciseWorkoutId");
      if (select) {
        select.innerHTML = "<option value=\"\">Select a workout</option>" + workouts.map(function (workout) {
          return "<option value=\"" + pageUtils.escapeHtml(workout.id) + "\">" +
            pageUtils.escapeHtml(workout.title) + "</option>";
        }).join("");
      }
      render();
    }, function (message) {
      pageUtils.showMessage("exerciseError", message);
    });
  }

  function loadExercises() {
    pageUtils.showMessage("exercisesLoadError", "");
    RestClient.request("GET", "exercises", undefined, function (response) {
      exercises = Array.isArray(response) ? response : [];
      render();
    }, function (message) {
      exercises = [];
      pageUtils.showEmptyRow("exercisesTableBody", 6, "Exercise list unavailable.");
      pageUtils.showMessage("exercisesLoadError", message);
    });
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.exercises = {
    onReady: function () {
      var isAdmin = Auth.isAdmin();
      document.querySelectorAll(".admin-only").forEach(function (element) {
        element.hidden = !isAdmin;
      });

      $(document).off(".fitpulseExercises")
        .on("click.fitpulseExercises", "#showExerciseForm", function () {
          document.getElementById("exerciseName").focus();
        })
        .on("click.fitpulseExercises", "#exerciseCancel", resetForm)
        .on("submit.fitpulseExercises", "#exerciseForm", function (event) {
          event.preventDefault();
          if (!Auth.isAdmin()) {
            return;
          }
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }

          var id = document.getElementById("exerciseId").value;
          var payload = {
            workout_id: Number(document.getElementById("exerciseWorkoutId").value),
            name: document.getElementById("exerciseName").value.trim(),
            muscle_group: document.getElementById("exerciseMuscleGroup").value.trim(),
            default_sets: Number(document.getElementById("exerciseSets").value),
            default_reps: Number(document.getElementById("exerciseReps").value)
          };
          var method = id ? "PUT" : "POST";
          var endpoint = id ? "exercises/" + encodeURIComponent(id) : "exercises";
          pageUtils.showMessage("exerciseError", "");
          pageUtils.setBusy("exerciseSubmit", true, "Saving...", id ? "Save changes" : "Save exercise");
          RestClient.request(method, endpoint, payload, function () {
            pageUtils.setBusy("exerciseSubmit", false);
            resetForm();
            loadExercises();
          }, function (message) {
            pageUtils.setBusy("exerciseSubmit", false);
            pageUtils.showMessage("exerciseError", message);
          });
        })
        .on("click.fitpulseExercises", "#exercisesTableBody [data-action]", function () {
          if (!Auth.isAdmin()) {
            return;
          }
          var id = this.getAttribute("data-id");
          var action = this.getAttribute("data-action");
          var exercise = exercises.find(function (item) {
            return String(item.id) === id;
          });
          if (!exercise) {
            return;
          }

          if (action === "edit") {
            document.getElementById("exerciseId").value = exercise.id;
            document.getElementById("exerciseWorkoutId").value = exercise.workout_id;
            document.getElementById("exerciseName").value = exercise.name || "";
            document.getElementById("exerciseMuscleGroup").value = exercise.muscle_group || "";
            document.getElementById("exerciseSets").value = exercise.default_sets;
            document.getElementById("exerciseReps").value = exercise.default_reps;
            document.getElementById("exerciseFormTitle").textContent = "Edit exercise";
            document.getElementById("exerciseSubmit").textContent = "Save changes";
            document.getElementById("exerciseCancel").hidden = false;
            document.getElementById("exerciseName").focus();
            return;
          }

          if (action === "delete" && window.confirm("Delete this exercise?")) {
            RestClient.request("DELETE", "exercises/" + encodeURIComponent(id), undefined, loadExercises, function (message) {
              pageUtils.showMessage("exercisesLoadError", message);
            });
          }
        });

      workouts = [];
      exercises = [];
      loadWorkouts();
      loadExercises();
    }
  };
}(window, document, jQuery));
