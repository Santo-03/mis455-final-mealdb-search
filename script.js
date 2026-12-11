const searchForm = document.getElementById("searchForm");
const searchBox = document.getElementById("searchBox");
const resultLimit = document.getElementById("resultLimit");
const displayArea = document.getElementById("displayArea");
const searchStatus = document.getElementById("searchStatus");
const showAll = document.getElementById("showAll");

let latestSearch = 0;
let meals = [];
let displayedCount = 0;

searchForm.addEventListener("submit", connect);
searchBox.addEventListener("input", () => searchBox.setCustomValidity(""));
showAll.addEventListener("click", () => {
    const firstNewCard = displayedCount;
    display(meals, meals.length);
    displayArea.children[firstNewCard]?.querySelector("h3").focus();
});

function connect(event) {
    event.preventDefault();

    const searchTerm = searchBox.value.trim();
    const limit = resultLimit.valueAsNumber;

    if (!searchTerm) {
        searchBox.setCustomValidity("Enter a meal name.");
        searchBox.reportValidity();
        return;
    }

    if (!Number.isInteger(limit) || limit < 1) {
        resultLimit.reportValidity();
        return;
    }

    const searchId = ++latestSearch;
    meals = [];
    displayedCount = 0;
    displayArea.textContent = "";
    showAll.hidden = true;
    searchStatus.textContent = "Loading meals…";

    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Meal search failed");
            }
            return response.json();
        })
        .then(data => {
            if (searchId === latestSearch) {
                display(data.meals ?? [], limit);
            }
        })
        .catch(() => {
            if (searchId === latestSearch) {
                searchStatus.textContent = "Could not load meals. Please try again.";
            }
        });
}

function display(results, limit) {
    meals = results;
    const endIndex = Math.min(limit, meals.length);

    for (let i = displayedCount; i < endIndex; i++) {
        const meal = meals[i];
        const card = document.createElement("article");
        card.classList.add("innerStyle");

        const title = document.createElement("h3");
        title.textContent = meal.strMeal;
        title.tabIndex = -1;
        card.appendChild(title);

        const image = document.createElement("img");
        image.src = meal.strMealThumb;
        image.alt = meal.strMeal;
        image.loading = "lazy";
        card.appendChild(image);

        const details = document.createElement("p");
        details.classList.add("meal-details");
        details.textContent = `Meal ID: ${meal.idMeal}`;
        card.appendChild(details);

        const instructionsHeading = document.createElement("h4");
        instructionsHeading.textContent = "Cooking instructions";
        card.appendChild(instructionsHeading);

        const instructions = document.createElement("p");
        instructions.classList.add("instructions");
        instructions.textContent = meal.strInstructions;
        card.appendChild(instructions);

        displayArea.appendChild(card);
    }

    displayedCount = endIndex;
    showAll.hidden = displayedCount >= meals.length;
    searchStatus.textContent = meals.length
        ? `Showing ${displayedCount} of ${meals.length} meals.`
        : "No meals found.";
}
