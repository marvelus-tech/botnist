/** Open top-bar Demo options menu and click an item by data-testid. */
export async function clickDemoMenuItem(page, itemTestId) {
  await page.getByTestId("platform-demo-menu").click();
  const panel = page.getByTestId("platform-demo-menu-panel");
  await panel.waitFor({ state: "visible", timeout: 10_000 });
  await panel.getByTestId(itemTestId).click();
}

/** Turn on presentation scenarios, then pick one from the demo menu. */
export async function pickDemoScenario(page, presenterTestId, scenarioId) {
  await clickDemoMenuItem(page, presenterTestId);
  await clickDemoMenuItem(page, `demo-scenario-${scenarioId}`);
}

/** Pick a scenario from Demo options (turns presenter on first if needed). */
export async function pickScenario(page, presenterTestId, scenarioId) {
  await page.getByTestId("platform-demo-menu").click();
  let panel = page.getByTestId("platform-demo-menu-panel");
  await panel.waitFor({ state: "visible", timeout: 10_000 });
  const scenarioItem = panel.getByTestId(`demo-scenario-${scenarioId}`);
  if ((await scenarioItem.count()) > 0) {
    await scenarioItem.click();
    return;
  }
  await panel.getByTestId(presenterTestId).click();
  await page.getByTestId("platform-demo-menu").click();
  panel = page.getByTestId("platform-demo-menu-panel");
  await panel.waitFor({ state: "visible", timeout: 10_000 });
  await panel.getByTestId(`demo-scenario-${scenarioId}`).click();
}