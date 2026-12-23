// Central configuration for the UI frontend.
// This is a fully static frontend: all data/auth/vision logic is served by the
// separate Java BFF (Backend-for-Frontend). Update BFF_BASE_URL if the BFF
// runs on a different host/port. See JAVA_BFF_SPEC.md and JAVA_SERVICE_SPEC.md
// for the backend build prompts.
const APP_CONFIG = {
  BFF_BASE_URL: 'http://localhost:8080/api'
};
