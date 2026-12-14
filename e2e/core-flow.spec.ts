import { expect, test, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";

/**
 * The stage-3 proof from PRODUCT.md §13 (ship checklist steps 8–9):
 * register → land on /dashboard → connect one demo network → publish one
 * post → see it in publishing history.
 *
 * Credentials are generated per run. Nothing is read from the environment
 * except `E2E_BASE_URL` (see playwright.config.ts). Against production the
 * account it creates is a throwaway `claude-e2e-<stamp>@example.invalid`.
 */

function freshAccount() {
  const stamp = Date.now().toString(36);
  const salt = randomBytes(3).toString("hex");
  return {
    username: `e2e_${stamp}${salt}`.slice(0, 20), // ^[a-z][a-z0-9_]{2,19}$
    displayName: "E2E Runner",
    email: `claude-e2e-${Date.now()}@example.invalid`,
    password: `Pw-${randomBytes(12).toString("base64url")}`,
  };
}

async function expectNoPageErrors(page: Page, errors: string[]) {
  expect(errors, `page errors: ${errors.join(" | ")}`).toEqual([]);
}

test("register, connect a demo network, publish, see it in history", async ({ page }) => {
  const account = freshAccount();
  const marker = `e2e ${Date.now().toString(36)} — written once, published to one demo network`;
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(String(err?.message ?? err)));

  await test.step("health endpoint answers", async () => {
    const res = await page.request.get("/api/v1/health");
    expect(res.ok()).toBe(true);
    const body = (await res.json()) as { ok?: boolean; service?: string; db?: string };
    expect(body.ok).toBe(true);
    expect(body.service).toBe("nexus");
    expect(["neon", "pglite"]).toContain(body.db);
  });

  await test.step("register a fresh account and land on the dashboard", async () => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Create your workspace" })).toBeVisible();
    await page.getByLabel("Username").fill(account.username);
    await page.getByLabel("Display name").fill(account.displayName);
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password").fill(account.password);
    await page.getByRole("button", { name: "Create account" }).click();
    await page.waitForURL(/\/dashboard\/?$/, { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  });

  await test.step("connect one demo network", async () => {
    await page.goto("/dashboard/connections");
    await expect(page.getByRole("heading", { name: "Connections" })).toBeVisible();
    // The first network in the picker (X) is pre-selected; its demo connector
    // only needs a handle.
    await page.getByLabel("Handle", { exact: true }).fill(`@${account.username}`);
    await page.getByRole("button", { name: /^Connect X$/ }).click();
    await expect(page.getByText(/^Connected X\. Imported \d+ posts\.$/)).toBeVisible();
    await expect(page.getByText(`@${account.username}`, { exact: true })).toBeVisible();
  });

  await test.step("publish one post", async () => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
    await page.getByRole("main").getByRole("button", { name: "New post" }).click();
    await expect(page.getByRole("heading", { name: "Compose" })).toBeVisible();
    const textarea = page.getByPlaceholder("What's happening?");
    await expect(textarea).toBeVisible();
    await textarea.fill(marker);
    const postButton = page.getByRole("button", { name: /^Post to 1 network$/ });
    await expect(postButton).toBeEnabled();
    await postButton.click();
    await expect(page.getByText(/^Posted · [\d.]+s$/)).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Done" }).click();
  });

  await test.step("see it in publishing history", async () => {
    await page.reload();
    await expect(page.getByRole("heading", { name: "Publishing history" })).toBeVisible();
    await expect(page.getByText(marker, { exact: true })).toBeVisible();
  });

  await expectNoPageErrors(page, pageErrors);
});
