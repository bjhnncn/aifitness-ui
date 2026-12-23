// Legacy script, kept for reference. The React app (src/pages/ExercisesPage.tsx)
// replaces it. ExerciseDB is accessed only by the BFF; no API key lives here.
const PLAN_TIER = 'DIAMOND'; // DIAMOND (exercise.js), GOLD (exercise1.js), SILVER (exercise2.js)
const GRAPHQL_URL = 'http://localhost:8080/api/graphql';

async function graphql(query, variables) {
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json();
  if (body.errors && body.errors.length) {
    const error = new Error(body.errors[0].message);
    error.code = (body.errors[0].extensions || {}).code;
    throw error;
  }
  return body.data;
}

function errorMessage(error) {
  if (error.code === 'UPSTREAM_RATE_LIMITED') {
    return 'The exercise service is rate limited right now. Please try again in a few minutes.';
  }
  if (error.code === 'UPSTREAM_UNAUTHORIZED') {
    return 'Exercise service is not configured.';
  }
  return 'Something went wrong. Please try again later.';
}

document.addEventListener('DOMContentLoaded', function () {
  const bodyPartsSelect = document.getElementById('body-parts');
  const fetchButton = document.getElementById('fetch-button');
  const exerciseAnimationsDiv = document.getElementById('exercise-animations');
  const messageEl = document.createElement('p');
  messageEl.style.color = '#ff6b6b';
  exerciseAnimationsDiv.before(messageEl);

  // Body parts are loaded once on page load and kept in the <select>.
  graphql('query($plan:PlanTier!){ bodyParts(plan:$plan) }', { plan: PLAN_TIER })
    .then(function (data) {
      data.bodyParts.forEach(function (part) {
        const option = document.createElement('option');
        option.value = part;
        option.textContent = part;
        bodyPartsSelect.appendChild(option);
      });
    })
    .catch(function (error) {
      messageEl.textContent = errorMessage(error);
    });

  fetchButton.addEventListener('click', function () {
    const selectedBodyPart = bodyPartsSelect.value;
    if (!selectedBodyPart) {
      alert('Please select a body part.');
      return;
    }

    messageEl.textContent = '';
    fetchButton.disabled = true;
    graphql('query($b:String!){ exercises(bodyPart:$b){ id name gifUrl bodyPart } }', {
      b: selectedBodyPart,
    })
      .then(function (data) {
        exerciseAnimationsDiv.innerHTML = '';
        data.exercises.forEach(function (exercise) {
          const exerciseItem = document.createElement('div');
          exerciseItem.classList.add('exercise-item', 'animate__animated', 'animate__fadeInUp');

          const img = document.createElement('img');
          img.src = exercise.gifUrl;
          img.classList.add('exercise-gif');
          img.addEventListener('click', zoomGif);

          const title = document.createElement('h3');
          title.textContent = exercise.name;

          exerciseItem.appendChild(img);
          exerciseItem.appendChild(title);
          exerciseAnimationsDiv.appendChild(exerciseItem);
        });
      })
      .catch(function (error) {
        messageEl.textContent = errorMessage(error);
      })
      .finally(function () {
        fetchButton.disabled = false;
      });
  });

  function zoomGif(event) {
    const zoomedGif = document.createElement('div');
    zoomedGif.classList.add('zoomed-gif');

    const closeButton = document.createElement('button');
    closeButton.textContent = 'Close';
    closeButton.classList.add('close-btn');
    closeButton.addEventListener('click', function () {
      zoomedGif.remove();
    });

    const zoomedImg = document.createElement('img');
    zoomedImg.src = event.target.src;
    zoomedImg.classList.add('zoomed-img');

    zoomedGif.appendChild(zoomedImg);
    zoomedGif.appendChild(closeButton);
    document.body.appendChild(zoomedGif);
  }
});
