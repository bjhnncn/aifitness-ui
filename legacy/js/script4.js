const startBtn = document.getElementById('start-btn');
const appContainer = document.getElementById('app-container');
const resetBtn = document.getElementById('reset-btn');
const video = document.getElementById('video');

// Pose detection / webcam video feed is now served by the Java BFF, which
// proxies the vision module running in the Service. See JAVA_BFF_SPEC.md
// for GET /vision/video-feed and POST /vision/reset.
const videoFeedUrl = `${APP_CONFIG.BFF_BASE_URL}/vision/video-feed`;

startBtn.addEventListener('click', () => {
    appContainer.style.display = 'flex';
    document.getElementById('initial-container').style.display = 'none';
    video.src = videoFeedUrl + "?" + new Date().getTime(); // Add timestamp to force image reload
});

resetBtn.addEventListener('click', () => {
    fetch(`${APP_CONFIG.BFF_BASE_URL}/vision/reset`, { method: 'POST' })
        .then(response => {
            if (response.ok) {
                console.log('Reset successful');
            } else {
                console.error('Error resetting');
            }
        })
        .catch(error => {
            console.error('Error resetting:', error);
        });
});