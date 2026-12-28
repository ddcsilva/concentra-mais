const { defineConfig } = require("@playwright/test");

const baseURL = "http://127.0.0.1:8185";

module.exports = defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  use: { baseURL, timezoneId: "America/Sao_Paulo", reducedMotion: "reduce" },
  webServer: {
    command: "python3 -m http.server 8185 --bind 127.0.0.1",
    url: baseURL,
    stderr: "ignore",
  },
});
