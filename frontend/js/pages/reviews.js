(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;
  var reviews = [];
  var workouts = [];
  var users = [];

  function resetForm() {
    var form = document.getElementById("reviewForm");
    if (form) {
      form.reset();
    }
    document.getElementById("reviewId").value = "";
    document.getElementById("reviewFormTitle").textContent = "Post a review";
    document.getElementById("reviewSubmit").textContent = "Submit review";
    document.getElementById("reviewCancel").hidden = true;
    pageUtils.showMessage("reviewError", "");
  }

  function workoutTitle(workoutId) {
    var workout = workouts.find(function (item) {
      return String(item.id) === String(workoutId);
    });
    return workout ? workout.title : "Workout #" + workoutId;
  }

  function authorName(userId) {
    var user = users.find(function (item) {
      return String(item.id) === String(userId);
    });
    var currentUser = Auth.getUser();
    if (!user && currentUser && String(currentUser.id) === String(userId)) {
      user = currentUser;
    }
    return user ? user.name : "User #" + userId;
  }

  function render() {
    var body = document.getElementById("reviewsTableBody");
    if (!reviews.length) {
      pageUtils.showEmptyRow("reviewsTableBody", 5, "No reviews found. Share your feedback above.");
      return;
    }

    body.innerHTML = reviews.map(function (review) {
      var actions = "<button type=\"button\" class=\"btn btn-sm btn-outline-primary me-1\" data-action=\"edit\" data-id=\"" +
        pageUtils.escapeHtml(review.id) + "\">Edit</button>" +
        "<button type=\"button\" class=\"btn btn-sm btn-outline-danger\" data-action=\"delete\" data-id=\"" +
        pageUtils.escapeHtml(review.id) + "\">Delete</button>";
      var stars = Number(review.rating) || 0;
      var starMarkup = "";
      for (var index = 0; index < Math.max(0, Math.min(5, stars)); index += 1) {
        starMarkup += "<i class=\"fas fa-star\" aria-hidden=\"true\"></i>";
      }
      return "<tr><td class=\"fw-bold\">" + pageUtils.escapeHtml(authorName(review.user_id)) +
        "</td><td class=\"text-warning text-nowrap\" aria-label=\"" + pageUtils.escapeHtml(stars) +
        " out of 5 stars\">" + starMarkup +
        "</td><td>" + pageUtils.escapeHtml(review.comment || "") +
        "</td><td>" + pageUtils.escapeHtml(workoutTitle(review.workout_id)) +
        "</td><td class=\"text-end text-nowrap\">" + actions + "</td></tr>";
    }).join("");
  }

  function loadReviews() {
    pageUtils.showMessage("reviewsLoadError", "");
    RestClient.request("GET", "reviews", undefined, function (response) {
      reviews = Array.isArray(response) ? response : [];
      render();
    }, function (message) {
      reviews = [];
      pageUtils.showEmptyRow("reviewsTableBody", 5, "Reviews are unavailable.");
      pageUtils.showMessage("reviewsLoadError", message);
    });
  }

  function loadWorkouts() {
    RestClient.request("GET", "workouts", undefined, function (response) {
      workouts = Array.isArray(response) ? response : [];
      var select = document.getElementById("reviewWorkoutId");
      if (select) {
        select.innerHTML = "<option value=\"\">Select a workout</option>" + workouts.map(function (workout) {
          return "<option value=\"" + pageUtils.escapeHtml(workout.id) + "\">" +
            pageUtils.escapeHtml(workout.title) + "</option>";
        }).join("");
      }
      render();
    }, function (message) {
      pageUtils.showMessage("reviewError", message);
    });
  }

  function loadUsers() {
    if (!Auth.isAdmin()) {
      users = [];
      return;
    }
    RestClient.request("GET", "users", undefined, function (response) {
      users = Array.isArray(response) ? response : [];
      render();
    }, function (message) {
      pageUtils.showMessage("reviewsLoadError", message);
    });
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.reviews = {
    onReady: function () {
      $(document).off(".fitpulseReviews")
        .on("click.fitpulseReviews", "#showReviewForm", function () {
          document.getElementById("reviewWorkoutId").focus();
        })
        .on("click.fitpulseReviews", "#reviewCancel", resetForm)
        .on("submit.fitpulseReviews", "#reviewForm", function (event) {
          event.preventDefault();
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }

          var id = document.getElementById("reviewId").value;
          var payload = {
            workout_id: Number(document.getElementById("reviewWorkoutId").value),
            rating: Number(document.getElementById("reviewRating").value),
            comment: document.getElementById("reviewComment").value.trim()
          };
          var method = id ? "PUT" : "POST";
          var endpoint = id ? "reviews/" + encodeURIComponent(id) : "reviews";
          pageUtils.showMessage("reviewError", "");
          pageUtils.setBusy("reviewSubmit", true, "Saving...", id ? "Save changes" : "Submit review");
          RestClient.request(method, endpoint, payload, function () {
            pageUtils.setBusy("reviewSubmit", false);
            resetForm();
            loadReviews();
          }, function (message) {
            pageUtils.setBusy("reviewSubmit", false);
            pageUtils.showMessage("reviewError", message);
          });
        })
        .on("click.fitpulseReviews", "#reviewsTableBody [data-action]", function () {
          var id = this.getAttribute("data-id");
          var review = reviews.find(function (item) {
            return String(item.id) === id;
          });
          if (!review) {
            return;
          }
          if (this.getAttribute("data-action") === "edit") {
            document.getElementById("reviewId").value = review.id;
            document.getElementById("reviewWorkoutId").value = review.workout_id;
            document.getElementById("reviewRating").value = review.rating;
            document.getElementById("reviewComment").value = review.comment || "";
            document.getElementById("reviewFormTitle").textContent = "Edit review";
            document.getElementById("reviewSubmit").textContent = "Save changes";
            document.getElementById("reviewCancel").hidden = false;
            document.getElementById("reviewWorkoutId").focus();
            return;
          }

          if (window.confirm("Delete this review?")) {
            RestClient.request("DELETE", "reviews/" + encodeURIComponent(id), undefined, loadReviews, function (message) {
              pageUtils.showMessage("reviewsLoadError", message);
            });
          }
        });

      reviews = [];
      workouts = [];
      users = [];
      loadReviews();
      loadWorkouts();
      loadUsers();
    }
  };
}(window, document, jQuery));
