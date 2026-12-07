import { expect, test } from "@playwright/test";

test("home page shows the coming soon placeholder", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Dara" })).toBeVisible();
  await expect(page.getByText("به زودی")).toBeVisible();
});
