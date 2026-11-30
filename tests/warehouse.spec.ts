import { test, expect } from "@playwright/test";

async function login(
  page: import("@playwright/test").Page,
  username: string,
  password: string
) {
  await page.goto("/login");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

  await page.getByRole("button", { name: /sign in/i }).click();
}

test("Admin can access warehouse and user management", async ({ page }) => {
  const username = process.env.EVAL_ADMIN_USERNAME;
  const password = process.env.EVAL_ADMIN_PASSWORD;

  test.skip(!username || !password, "Admin credentials are required.");

  await login(page, username!, password!);

  await expect(page).toHaveURL(/dashboard/);

  await expect(
    page.getByRole("link", { name: "User Management" })
  ).toBeVisible();

  await page.goto("/warehouse");

  await expect(
    page.getByRole("heading", { name: "Warehouse", exact: true })
  ).toBeVisible();

  const loadButton = page.getByRole("button", { name: "Load Pallet" });

  await expect(loadButton).toBeVisible();
  await loadButton.click();

  await expect(
    page.getByRole("heading", { name: "Load Pallet", exact: true })
  ).toBeVisible();

  await page.goto("/users");

  await expect(
    page.getByRole("heading", { name: "User Management" })
  ).toBeVisible();
});

test("Auditor has read-only warehouse and dashboard access", async ({ page }) => {
  const username = process.env.EVAL_AUDITOR_USERNAME;
  const password = process.env.EVAL_AUDITOR_PASSWORD;

  test.skip(!username || !password, "Auditor credentials are required.");

  await login(page, username!, password!);

  await expect(page).toHaveURL(/dashboard/);

  await expect(
    page.getByRole("link", { name: "User Management" })
  ).toHaveCount(0);

  await page.goto("/warehouse");

  await expect(
    page.getByRole("heading", { name: "Warehouse", exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Load Pallet" })
  ).toHaveCount(0);

  await page.goto("/warehouse/load");

  await expect(
    page.getByRole("heading", { name: "Load Pallet", exact: true })
  ).toHaveCount(0);
});

test("Technician can load pallets but cannot access admin pages", async ({ page }) => {
  const username = process.env.EVAL_TECHNICIAN_USERNAME;
  const password = process.env.EVAL_TECHNICIAN_PASSWORD;

  test.skip(!username || !password, "Technician credentials are required.");

  await login(page, username!, password!);

  await expect(page).toHaveURL(/warehouse/);

  await expect(
    page.getByRole("button", { name: "Load Pallet" })
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "User Management" })
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Load Pallet" }).click();

  await expect(
    page.getByRole("heading", { name: "Load Pallet", exact: true })
  ).toBeVisible();

  await page.goto("/warehouse/load");

  await expect(
    page.getByRole("heading", { name: "Load Pallet", exact: true })
  ).toHaveCount(0);

  await page.goto("/dashboard");

  await expect(page).toHaveURL(/warehouse$/);

  await page.goto("/users");

  await expect(page).toHaveURL(/warehouse$/);
});

test("Technician can load and unload a pallet", async ({ page }) => {
  const username = process.env.EVAL_TECHNICIAN_USERNAME;
  const password = process.env.EVAL_TECHNICIAN_PASSWORD;

  test.skip(!username || !password, "Technician credentials are required.");

  const uniqueId = Date.now();
  const palletNumber = `E2E-${uniqueId}`;
  const barcode = `BAR-${uniqueId}`;

  await login(page, username!, password!);

  await expect(page).toHaveURL(/warehouse/);

  await page.getByRole("button", { name: "Load Pallet" }).click();

  await expect(
    page.getByRole("heading", { name: "Load Pallet", exact: true })
  ).toBeVisible();

  const destinationSelect = page.getByLabel("Destination");
  const firstAvailableOption = destinationSelect.locator("option").nth(1);
  const destination = await firstAvailableOption.getAttribute("value");

  expect(destination).toBeTruthy();

  await page.getByLabel("Pallet Number").fill(palletNumber);
  await page.getByLabel("Barcode").fill(barcode);
  await page.getByLabel("Product Name").fill("Playwright Test Product");
  await page.getByLabel("Quantity").fill("10");
  await destinationSelect.selectOption(destination!);

  page.once("dialog", (dialog) => dialog.accept());

  await page.getByRole("button", {
    name: "Confirm Pallet Load",
  }).click();

  await expect(
    page.getByRole("heading", { name: "Load Pallet", exact: true })
  ).toHaveCount(0);

  const occupiedLocation = page.getByRole("button", {
    name: `${destination}, Occupied`,
  });

  await expect(occupiedLocation).toBeVisible();
  await occupiedLocation.click();

  await expect(page.getByText(palletNumber)).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());

  await page.getByRole("button", {
    name: "Unload Pallet",
  }).click();

  await expect(
    page.getByRole("button", {
      name: `${destination}, Free`,
    })
  ).toBeVisible();
});

test("Admin can create and deactivate a user", async ({ page }) => {
  const username = process.env.EVAL_ADMIN_USERNAME;
  const password = process.env.EVAL_ADMIN_PASSWORD;

  test.skip(!username || !password, "Admin credentials are required.");

  const testUsername = `pw-e2e-${Date.now()}`;
  const testPassword = `NexStore!Qa${Date.now()}x`;

  await login(page, username!, password!);

  await expect(page).toHaveURL(/dashboard/);

  await page.goto("/users");

  await expect(
    page.getByRole("heading", { name: "User Management" })
  ).toBeVisible();

  await page.getByLabel("Username").fill(testUsername);
  await page.getByLabel("Password").fill(testPassword);
  await page.getByLabel("User role").selectOption("TECHNICIAN");

  await page.getByRole("button", { name: "Create User" }).click();

  const userRow = page.locator("tr").filter({
    hasText: testUsername,
  });

  await expect(userRow).toBeVisible();
  await expect(userRow.getByText("Active")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());

  await userRow.getByRole("button", { name: "Deactivate" }).click();

  await expect(userRow.getByText("Inactive")).toBeVisible();
});