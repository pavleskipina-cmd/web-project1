(function (window, document) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;

  function renderList(id, rows, emptyMessage, renderRow) {
    var list = document.getElementById(id);
    if (!list) {
      return;
    }
    if (!rows.length) {
      list.innerHTML = "<li class=\"list-group-item text-muted\">" + pageUtils.escapeHtml(emptyMessage) + "</li>";
      return;
    }
    list.innerHTML = rows.map(renderRow).join("");
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.dashboard = {
    onReady: function () {
      RestClient.request("GET", "workouts", undefined, function (workouts) {
        workouts = Array.isArray(workouts) ? workouts : [];
        document.getElementById("dashboardWorkoutCount").textContent = String(workouts.length);
        renderList("dashboardRecentWorkouts", workouts.slice().reverse().slice(0, 5), "No workouts logged yet.", function (workout) {
          return "<li class=\"list-group-item\"><strong>" + pageUtils.escapeHtml(workout.title) +
            "</strong><span class=\"text-muted ms-2\">" + pageUtils.escapeHtml(workout.category) + "</span></li>";
        });
        pageUtils.showMessage("dashboardWorkoutError", "");
      }, function (message) {
        document.getElementById("dashboardWorkoutCount").textContent = "0";
        pageUtils.showMessage("dashboardWorkoutError", message);
        renderList("dashboardRecentWorkouts", [], "Workout data is unavailable.");
      });

      RestClient.request("GET", "nutrition_logs", undefined, function (logs) {
        logs = Array.isArray(logs) ? logs : [];
        var calories = logs.reduce(function (total, log) {
          return total + pageUtils.number(log.calories);
        }, 0);
        document.getElementById("dashboardCalories").textContent = calories.toLocaleString() + " kcal";
        document.getElementById("dashboardNutritionCount").textContent = String(logs.length);
        renderList("dashboardRecentNutrition", logs.slice(0, 5), "No nutrition logs yet.", function (log) {
          return "<li class=\"list-group-item\"><strong>" + pageUtils.escapeHtml(log.meal_type) +
            "</strong><span class=\"text-muted ms-2\">" + pageUtils.escapeHtml(log.date) +
            " · " + pageUtils.escapeHtml(log.calories) + " kcal</span></li>";
        });
        pageUtils.showMessage("dashboardNutritionError", "");
      }, function (message) {
        document.getElementById("dashboardCalories").textContent = "0 kcal";
        document.getElementById("dashboardNutritionCount").textContent = "0";
        pageUtils.showMessage("dashboardNutritionError", message);
        renderList("dashboardRecentNutrition", [], "Nutrition data is unavailable.");
      });
    }
  };
}(window, document));
