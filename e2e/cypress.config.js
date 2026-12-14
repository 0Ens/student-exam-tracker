const { defineConfig } = require('cypress');

// The frontend runs on baseUrl and the API on apiUrl (see the README, "End-to-end tests").
module.exports = defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5173',
    env: { apiUrl: 'http://localhost:4000/api' },
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    screenshotOnRunFailure: true,
  },
});
