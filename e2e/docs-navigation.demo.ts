import { expect, test } from "@playwright/test";

import { open } from "./demo.ts";

for (const path of ["", "builder.html"]) {
  test(`Docs follows initial and live language on ${path || "the native tools"}`, async ({ page }) => {
    const errors = await open(page, "?lang=ja", path);
    const desk = page.locator('header nav > a[data-say="pageDocs"]');
    const phone = !(await desk.isVisible());
    const docs = phone ? page.locator('header kazoku-menu.fam-menu [data-say="pageDocs"]') : desk;
    await expect(docs).toHaveText("ドキュメント");
    await expect(docs).toHaveAttribute("href", "docs/ja/index.html");
    await page.locator("kazoku-language-picker .opener").click();
    await page.locator('kazoku-language-picker button[data-v="en"]').click();
    await page.keyboard.press("Escape");
    await expect(docs).toHaveAttribute("href", "docs/index.html");
    await page.locator("kazoku-language-picker .opener").click();
    await page.locator('kazoku-language-picker button[data-v="ja"]').click();
    await page.keyboard.press("Escape");
    if (phone) await page.locator("header kazoku-menu.fam-menu button.opener").click();
    await docs.click();
    await expect(page).toHaveURL("/docs/ja/index.html");
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    expect(errors).toEqual([]);
  });
}
