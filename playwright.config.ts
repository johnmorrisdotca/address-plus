// The demo's own tests: a real browser, real taps. `pnpm test:demo` builds the demo and runs them. The page is served
// to the browser by the tests themselves (e2e/demo.ts), so no port is opened.
import process from "node:process";
import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.ADDRESS_PLUS_TEST_PORT ?? "8176");
if (!Number.isInteger(port) || port < 8175 || port > 8199) {
  throw new Error("ADDRESS_PLUS_TEST_PORT must be a port in the range 8175–8199.");
}

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

export default defineConfig({
  // One browser at a time on a machine: a run waits its turn in kazoku-ui's queue.
  globalSetup: "@johnmorrisdotca/kazoku-ui/testing/global-setup",
  testDir: "e2e",
  testMatch: ["*.demo.ts", "docs-site.demo.mjs"],
  fullyParallel: true,
  forbidOnly: true,
  reporter: "list",
  use: { baseURL: `http://address-plus.test:${port}`, reducedMotion: "reduce", locale: "en-US" },
  expect: { toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css" } },
  projects: [
    { name: "chromium-phone", use: { ...devices["Desktop Chrome"], ...phone } },
    { name: "chromium-desk", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
});
