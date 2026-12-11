(function (window, document, $) {
  "use strict";

  var pageUtils = window.FitPulsePageUtils;
  var logs = [];
  var recipes = [];

  function resetForm() {
    var form = document.getElementById("nutritionForm");
    if (form) {
      form.reset();
    }
    document.getElementById("nutritionLogId").value = "";
    document.getElementById("nutritionDate").value = pageUtils.today();
    document.getElementById("nutritionFormTitle").textContent = "Add nutrition log";
    document.getElementById("nutritionSubmit").textContent = "Save log";
    document.getElementById("nutritionCancel").hidden = true;
    pageUtils.showMessage("nutritionError", "");
  }

  function renderLogs() {
    var body = document.getElementById("nutritionTableBody");
    if (!logs.length) {
      pageUtils.showEmptyRow("nutritionTableBody", 5, "No nutrition logs found. Add your first log above.");
      return;
    }
    body.innerHTML = logs.map(function (log) {
      return "<tr><td>" + pageUtils.escapeHtml(log.date) +
        "</td><td class=\"fw-bold\">" + pageUtils.escapeHtml(log.meal_type) +
        "</td><td>" + pageUtils.escapeHtml(log.calories) + " kcal</td><td>" +
        pageUtils.escapeHtml(log.protein_grams) + " g</td><td class=\"text-end text-nowrap\">" +
        "<button type=\"button\" class=\"btn btn-sm btn-outline-primary me-1\" data-action=\"edit\" data-id=\"" +
        pageUtils.escapeHtml(log.id) + "\">Edit</button>" +
        "<button type=\"button\" class=\"btn btn-sm btn-outline-danger\" data-action=\"delete\" data-id=\"" +
        pageUtils.escapeHtml(log.id) + "\">Delete</button></td></tr>";
    }).join("");
  }

  function loadLogs() {
    pageUtils.showMessage("nutritionLoadError", "");
    RestClient.request("GET", "nutrition_logs", undefined, function (response) {
      logs = Array.isArray(response) ? response : [];
      var calories = logs.reduce(function (total, log) {
        return total + pageUtils.number(log.calories);
      }, 0);
      var protein = logs.reduce(function (total, log) {
        return total + pageUtils.number(log.protein_grams);
      }, 0);
      document.getElementById("nutritionCaloriesTotal").textContent = calories.toLocaleString() + " kcal";
      document.getElementById("nutritionProteinTotal").textContent = protein.toFixed(1).replace(/\.0$/, "") + " g";
      renderLogs();
    }, function (message) {
      logs = [];
      document.getElementById("nutritionCaloriesTotal").textContent = "0 kcal";
      document.getElementById("nutritionProteinTotal").textContent = "0 g";
      pageUtils.showEmptyRow("nutritionTableBody", 5, "Nutrition logs are unavailable.");
      pageUtils.showMessage("nutritionLoadError", message);
    });
  }

  function renderRecipes() {
    var results = document.getElementById("recipeResults");
    if (!recipes.length) {
      results.innerHTML = "<p class=\"text-muted mb-0\">No recipes found. Try another search.</p>";
      return;
    }

    results.innerHTML = recipes.map(function (recipe) {
      var image = pageUtils.externalImageUrl(recipe.image);
      var ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients.slice(0, 4) : [];
      var ingredientText = ingredients.map(function (ingredient) {
        return pageUtils.escapeHtml(ingredient.measure ? ingredient.measure + " " + ingredient.name : ingredient.name);
      }).join(", ");
      var imageMarkup = image
        ? "<img src=\"" + pageUtils.escapeHtml(image) + "\" class=\"card-img-top\" alt=\"\" loading=\"lazy\">"
        : "";
      return "<div class=\"col-12\"><article class=\"card h-100\">" + imageMarkup +
        "<div class=\"card-body\"><h6 class=\"card-title\">" + pageUtils.escapeHtml(recipe.name) +
        "</h6><p class=\"small text-muted mb-2\">" + pageUtils.escapeHtml(recipe.category) +
        (recipe.area ? " · " + pageUtils.escapeHtml(recipe.area) : "") +
        "</p><p class=\"small mb-3\">" + (ingredientText || "Ingredient details unavailable.") +
        "</p><button type=\"button\" class=\"btn btn-sm btn-outline-primary\" data-action=\"use-recipe\" data-name=\"" +
        pageUtils.escapeHtml(recipe.name) + "\">Use in nutrition log</button></div></article></div>";
    }).join("");
  }

  function searchRecipes(term) {
    recipes = [];
    document.getElementById("recipeResults").innerHTML = "<p class=\"text-muted mb-0\">Searching recipes...</p>";
    pageUtils.showMessage("recipeError", "");
    RestClient.request("GET", "recipes/search?q=" + encodeURIComponent(term) + "&limit=10", undefined, function (response) {
      recipes = Array.isArray(response) ? response : [];
      renderRecipes();
    }, function (message) {
      recipes = [];
      document.getElementById("recipeResults").innerHTML = "";
      pageUtils.showMessage("recipeError", message + " You can still add nutrition logs and retry the search.");
    });
  }

  window.FitPulsePages = window.FitPulsePages || {};
  window.FitPulsePages.nutrition = {
    onReady: function () {
      $(document).off(".fitpulseNutrition")
        .on("click.fitpulseNutrition", "#showNutritionForm", function () {
          document.getElementById("nutritionMealType").focus();
        })
        .on("click.fitpulseNutrition", "#nutritionCancel", resetForm)
        .on("submit.fitpulseNutrition", "#nutritionForm", function (event) {
          event.preventDefault();
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }

          var id = document.getElementById("nutritionLogId").value;
          var payload = {
            meal_type: document.getElementById("nutritionMealType").value.trim(),
            calories: Number(document.getElementById("nutritionCalories").value),
            protein_grams: Number(document.getElementById("nutritionProtein").value),
            date: document.getElementById("nutritionDate").value
          };
          var method = id ? "PUT" : "POST";
          var endpoint = id ? "nutrition_logs/" + encodeURIComponent(id) : "nutrition_logs";
          pageUtils.showMessage("nutritionError", "");
          pageUtils.setBusy("nutritionSubmit", true, "Saving...", id ? "Save changes" : "Save log");
          RestClient.request(method, endpoint, payload, function () {
            pageUtils.setBusy("nutritionSubmit", false);
            resetForm();
            loadLogs();
          }, function (message) {
            pageUtils.setBusy("nutritionSubmit", false);
            pageUtils.showMessage("nutritionError", message);
          });
        })
        .on("click.fitpulseNutrition", "#nutritionTableBody [data-action]", function () {
          var id = this.getAttribute("data-id");
          var log = logs.find(function (item) {
            return String(item.id) === id;
          });
          if (!log) {
            return;
          }
          if (this.getAttribute("data-action") === "edit") {
            document.getElementById("nutritionLogId").value = log.id;
            document.getElementById("nutritionMealType").value = log.meal_type || "";
            document.getElementById("nutritionCalories").value = log.calories;
            document.getElementById("nutritionProtein").value = log.protein_grams;
            document.getElementById("nutritionDate").value = log.date;
            document.getElementById("nutritionFormTitle").textContent = "Edit nutrition log";
            document.getElementById("nutritionSubmit").textContent = "Save changes";
            document.getElementById("nutritionCancel").hidden = false;
            document.getElementById("nutritionMealType").focus();
            return;
          }

          if (window.confirm("Delete this nutrition log?")) {
            RestClient.request("DELETE", "nutrition_logs/" + encodeURIComponent(id), undefined, loadLogs, function (message) {
              pageUtils.showMessage("nutritionLoadError", message);
            });
          }
        })
        .on("submit.fitpulseNutrition", "#recipeSearchForm", function (event) {
          event.preventDefault();
          if (!this.checkValidity()) {
            this.reportValidity();
            return;
          }
          searchRecipes(document.getElementById("recipeSearchTerm").value.trim());
        })
        .on("click.fitpulseNutrition", "#recipeResults [data-action=\"use-recipe\"]", function () {
          var name = this.getAttribute("data-name") || "";
          document.getElementById("nutritionMealType").value = name.slice(0, 50);
          if (!document.getElementById("nutritionDate").value) {
            document.getElementById("nutritionDate").value = pageUtils.today();
          }
          pageUtils.showMessage("recipeError", "Recipe name added to the log form. Enter the nutrition values yourself.", "info");
          document.getElementById("nutritionCalories").focus();
          document.getElementById("nutritionEditor").scrollIntoView({ behavior: "smooth", block: "start" });
        });

      resetForm();
      loadLogs();
      searchRecipes(document.getElementById("recipeSearchTerm").value.trim() || "chicken");
    }
  };
}(window, document, jQuery));
