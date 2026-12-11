import process from "node:process";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { open } from "./demo.ts";

const views = [
  { name: "address-tools", path: "", query: "?lang=en", ready: '[data-testid="parse-answer"]' },
  { name: "field-builder", path: "builder.html", query: "?lang=en", ready: "#bld-stage address-field input" },
  { name: "embedded-field", path: "embed/", query: "?lang=en&country=US", ready: "address-field input" },
  { name: "documentation", path: "docs/index.html", query: "", ready: "main h1" },
];

test.use({ colorScheme: "light" });

for (const { name, path, query, ready } of views) {
  test.describe(name, () => {
    test.beforeEach(async ({ page }) => {
      const errors = await open(page, query, path);
      await expect(page.locator(ready)).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      expect(errors).toEqual([]);
    });

    test("passes the accessibility scan", async ({ page }, info) => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      const unexpected = violations.flatMap(({ id, nodes }) =>
        nodes.flatMap(({ any, target, failureSummary }) => {
          // KAZOKU-UI-180 tracks this one color pair in the shared light theme.
          const sharedContrast = id === "color-contrast" && any.some(({ data }) => {
            const colors = data as { fgColor?: string; bgColor?: string } | undefined;
            return colors?.fgColor === "#6b6f68" && colors.bgColor === "#f4efe4";
          });
          return sharedContrast ? [] : [{ id, target, failureSummary }];
        }),
      );
      if (violations.length > 0) {
        await info.attach("axe violations", { body: JSON.stringify(violations, null, 2), contentType: "application/json" });
      }
      expect(unexpected).toEqual([]);
    });

    test("matches the desktop screenshot", async ({ page }, info) => {
      test.skip(
        info.project.name !== "chromium-desk" || process.platform !== "linux" || process.arch !== "x64",
        "The desktop baselines use the x64 Linux CI image and its fonts.",
      );
      await expect(page).toHaveScreenshot(`${name}.png`);
    });
  });
}
