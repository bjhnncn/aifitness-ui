function openDietPlan(planId) {
    // Diet plan content is now owned by the Java BFF/Service instead of being
    // hardcoded here. See JAVA_BFF_SPEC.md for GET /api/diet-plans/{planCode}.
    fetch(`${APP_CONFIG.BFF_BASE_URL}/diet-plans/${planId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load diet plan');
            }
            return response.json();
        })
        .then(plan => {
            const mealItems = plan.meals
                .map((meal, index) => `<div class="meal-item">Meal ${index + 1}: ${meal}</div>`)
                .join('');
            const planContent = `<h2>${plan.title}</h2>${mealItems}`;
            renderDietPlanWindow(planContent);
        })
        .catch(error => {
            console.error('Error loading diet plan:', error);
            alert('Could not load the diet plan. Please try again later.');
        });
}

function renderDietPlanWindow(planContent) {
    const newWindow = window.open('', '_blank');
    newWindow.document.write(`
        <style>
            body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-start;
                height: 100vh;
                margin: 0;
                font-family: Arial, sans-serif;
            }
            .meal-item {
                margin: 10px 0;
                padding: 5px;
                border: 1px solid #ccc;
                border-radius: 5px;
            }
            .back-btn-container {
                margin-top: 20px;
                text-align: center;
            }
            .back-btn {
                cursor: pointer;
                padding: 10px 20px;
                background-color: #008000;
                color: #fff;
                border: none;
                border-radius: 5px;
            }
        </style>
        <div>
            <div class="meal-plan">
                ${planContent}
            </div>
            <div class="back-btn-container">
                <button class="back-btn" onclick="window.parent.focus(); window.close();">Back to Main Menu</button>
            </div>
        </div>
    `);
    newWindow.document.close();
}
