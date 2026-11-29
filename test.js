const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.resolve(__dirname, 'index.html'));

  // Check page loaded
  const title = await page.textContent('h1');
  console.assert(title === 'Meeting Math', `Title: ${title}`);

  // Check attendees pre-filled
  const rows = await page.$$('.attendee-row');
  console.assert(rows.length === 6, `Attendees: ${rows.length}`);
  console.log(`OK: ${rows.length} attendees pre-loaded`);

  // Check combined rate shown
  const hourly = await page.textContent('#stat-hourly');
  console.assert(hourly === '$625/hr', `Hourly: ${hourly}`);
  console.log(`OK: Combined rate ${hourly}`);

  // Start the timer
  await page.click('#start-btn');
  const btnText = await page.textContent('#start-btn');
  console.assert(btnText === 'Pause', `Button: ${btnText}`);

  // Wait 2 seconds, verify cost increased
  await page.waitForTimeout(2000);
  const costText = await page.textContent('.cost-value');
  const cost = parseFloat(costText.replace('$', ''));
  console.assert(cost > 0, `Cost should be > 0, got ${cost}`);
  console.log(`OK: Cost after 2s = ${costText}`);

  // Pause
  await page.click('#start-btn');
  const pausedBtn = await page.textContent('#start-btn');
  console.assert(pausedBtn === 'Resume', `Button after pause: ${pausedBtn}`);

  // Check elapsed shows something
  const elapsed = await page.textContent('.elapsed');
  console.assert(elapsed !== '00:00', `Elapsed: ${elapsed}`);
  console.log(`OK: Elapsed = ${elapsed}`);

  // Test adding an attendee via preset
  const presetCount = rows.length;
  await page.click('.preset-btn');
  const newRows = await page.$$('.attendee-row');
  console.assert(newRows.length === presetCount + 1, `After preset: ${newRows.length}`);
  console.log(`OK: Added preset, now ${newRows.length} attendees`);

  // Test removing an attendee
  await page.click('.attendee-row:last-child .remove-btn');
  const afterRemove = await page.$$('.attendee-row');
  console.assert(afterRemove.length === presetCount, `After remove: ${afterRemove.length}`);
  console.log(`OK: Removed attendee, back to ${afterRemove.length}`);

  // Test reset
  await page.click('#reset-btn');
  const resetCost = await page.textContent('.cost-value');
  console.assert(resetCost === '$0.00', `After reset: ${resetCost}`);
  console.log(`OK: Reset works, cost = ${resetCost}`);

  // Check milestone is empty after reset
  const milestone = await page.textContent('.milestone');
  console.assert(milestone === '', `Milestone after reset: "${milestone}"`);
  console.log('OK: Milestone cleared after reset');

  // Test custom add form
  await page.fill('input[name="name"]', 'Test Person');
  await page.fill('input[name="rate"]', '100');
  await page.click('.add-form button[type="submit"]');
  const finalRows = await page.$$('.attendee-row');
  console.assert(finalRows.length === presetCount + 1, `After custom add: ${finalRows.length}`);
  console.log(`OK: Custom add, now ${finalRows.length} attendees`);

  console.log('\nAll tests passed!');
  await browser.close();
})();
