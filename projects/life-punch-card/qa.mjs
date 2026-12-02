import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const root = process.env.PUNCH_QA_URL || 'http://127.0.0.1:3217/showcase/life-punch-card';
for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  const context = await browser.newContext({ viewport, reducedMotion: viewport.width === 390 ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(root, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByText('Explore a sample card box').waitFor({ timeout: 30000 });
  if (viewport.width === 390) {
    const before = await page.locator('.pc-big-number').innerText();
    await page.evaluate(async () => {
      const database = await new Promise((resolve, reject) => { const request = indexedDB.open('LifePunchCardDB'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); });
      await new Promise((resolve, reject) => { const transaction = database.transaction('cards', 'readwrite'); for (const id of ['example-stretch', 'example-journal', 'example-plan']) transaction.objectStore('cards').delete(id); transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error); });
      database.close();
    });
    await page.reload();
    await page.getByText('Explore a sample card box').waitFor();
    await page.getByRole('button', { name: /Open Card Box/ }).click();
    await page.getByRole('dialog', { name: 'Card Box' }).getByRole('tab', { name: /Daily cards 2/ }).waitFor();
    await page.getByRole('dialog', { name: 'Card Box' }).getByRole('button', { name: 'Close' }).click();
    if ((await page.locator('.pc-big-number').innerText()) !== before) throw Error('Example update changed punch history');
  }
  await page.evaluate(() => {
    window.__punchAudio = { contexts: 0, noise: 0 };
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(...args) {
        super(...args);
        window.__punchAudio.contexts++;
        const original = this.createBufferSource.bind(this);
        this.createBufferSource = () => { window.__punchAudio.noise++; return original(); };
      }
    };
  });
  if ((await page.evaluate(() => window.__punchAudio.contexts)) !== 0) throw Error('Audio started on load');
  await page.getByRole('button', { name: 'Play punch sound' }).click();
  if ((await page.evaluate(() => window.__punchAudio.contexts)) !== 1) throw Error('Logo did not play the punch sound');
  if (await page.locator('.pc-weekly').count()) throw Error('Separate weekly card remains');
  await page.getByRole('heading', { name: "Today's tasks" }).waitFor();
  const dailyCount = await page.locator('.pc-daily .pc-paper-head span').last().innerText();
  const dailySlots = await page.locator('.pc-daily > .pc-slot-grid .pc-slot').count();
  const punchedDaily = await page.locator('.pc-daily > .pc-slot-grid .pc-slot.is-done').count();
  if (dailyCount !== `${punchedDaily} / ${dailySlots} PUNCHED`) throw Error('Top count includes weekly slots');
  if (await page.locator('.pc-daily .pc-binding span').count() !== 3) throw Error('Working card rings missing');
  if ((await page.locator('.pc-daily').evaluate(element => getComputedStyle(element).borderTopLeftRadius)) !== '0px') throw Error('Working card still has rounded corners');
  await page.getByRole('heading', { name: 'Anytime this week' }).waitFor();
  if (await page.locator('.pc-daily .pc-slot').count() < 2) throw Error('Combined card lacks slots');
  if (!(await page.locator('.pc-big-number').innerText()).includes('/ 56')) throw Error('Example does not show 56 slots');
  if (await page.getByRole('button', { name: 'Correct history' }).count()) throw Error('Correction shown in current week');

  const open = page.locator('.pc-daily .pc-slot:not(.is-done)').first();
  if (await open.count()) {
    await open.click();
    await page.locator('.pc-daily .pc-slot.is-done').first().waitFor();
    const audio = await page.evaluate(() => window.__punchAudio);
    if (viewport.width === 390 && audio.contexts !== 1) throw Error('Reduced-motion punch played sound');
    if (viewport.width === 1440 && (audio.contexts !== 2 || audio.noise < 6)) throw Error('Mechanical sound did not play once with layered strikes');
    await page.locator('.pc-daily .pc-slot.is-done').last().click();
  }
  await page.getByRole('button', { name: 'Settings and backup' }).click();
  await page.getByRole('dialog', { name: 'Settings and backup' }).getByRole('button', { name: 'On', exact: true }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  const quietBefore = await page.evaluate(() => window.__punchAudio.contexts);
  await page.getByRole('button', { name: 'Play punch sound' }).click();
  if ((await page.evaluate(() => window.__punchAudio.contexts)) !== quietBefore) throw Error('Logo played sound while off');
  const quietSlot = page.locator('.pc-anytime .pc-slot:not(.is-done):not(:disabled)').first();
  if (await quietSlot.count()) {
    await quietSlot.click();
    if ((await page.evaluate(() => window.__punchAudio.contexts)) !== quietBefore) throw Error('Sound played while off');
  }

  await page.getByRole('button', { name: '← Previous week' }).click();
  await page.getByRole('button', { name: 'Correct history' }).waitFor();
  await page.getByRole('button', { name: 'Correct history' }).click();
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  if (await page.getByRole('button', { name: /Correct history|Finish correcting/ }).count()) throw Error('Correction did not hide on return');
  for (let step = 0; step < 3; step++) await page.getByRole('button', { name: 'Next week →' }).click();
  if (await page.getByText('THE LONG GAME').count()) throw Error('Long-game panel remained outside challenge');
  if (await page.getByRole('button', { name: 'Correct history' }).count()) throw Error('Correction appeared in a future week');
  await page.getByRole('button', { name: 'Today', exact: true }).click();

  await page.getByRole('button', { name: /Open Card Box/ }).click();
  const box = page.getByRole('dialog', { name: 'Card Box' });
  await box.waitFor();
  if (!(await box.getByRole('button', { name: 'Close' }).evaluate(element => document.activeElement === element))) throw Error('Card Box did not move focus inside');
  await box.getByRole('tab', { name: /Daily cards/ }).focus();
  await page.keyboard.press('ArrowRight');
  if ((await box.getByRole('tab', { name: /Weekly cards/ }).getAttribute('aria-selected')) !== 'true') throw Error('Keyboard tab switch failed');
  await page.keyboard.press('ArrowLeft');
  if ((await box.getByRole('tab', { name: /Daily cards/ }).getAttribute('aria-selected')) !== 'true') throw Error('Keyboard return to daily failed');
  await box.getByRole('tab', { name: /Daily cards/ }).click();
  await box.locator('.pc-rolodex-card').getByText('Make a sketch').waitFor();
  if (await box.locator('.pc-rolodex-card .pc-binding span').count() !== 3) throw Error('Card Box rings missing');
  if ((await box.locator('.pc-rolodex-card').evaluate(element => getComputedStyle(element).borderTopLeftRadius)) !== '0px') throw Error('Card Box card still has rounded corners');
  const cardAnimation = await box.locator('.pc-rolodex-card').evaluate(element => getComputedStyle(element).animationName);
  if (viewport.width === 390 && cardAnimation !== 'none') throw Error('Reduced-motion card still flips');
  if (viewport.width === 1440 && !cardAnimation.includes('pc-flip')) throw Error('Rolodex flip animation is missing');
  await box.getByRole('button', { name: 'Next card' }).click();
  await box.locator('.pc-rolodex-card').getByText('Stretch break').waitFor();
  await box.getByRole('button', { name: 'Previous card' }).click();
  await box.locator('.pc-rolodex-card').getByText('Make a sketch').waitFor();
  await page.screenshot({ path: `/tmp/life-punch-cardbox-${viewport.width}.png`, fullPage: true });
  const daily = box.locator('.pc-active-row').filter({ hasText: 'A little each day' });
  await daily.getByRole('button', { name: 'Deactivate' }).click();
  await daily.waitFor({ state: 'hidden' });
  await box.locator('.pc-rolodex-card').getByText('A little each day').waitFor();
  await box.getByRole('button', { name: 'Activate card' }).click();
  await box.locator('.pc-active-row').filter({ hasText: 'A little each day' }).waitFor();
  if (!(await page.locator('.pc-big-number').innerText()).includes('/ 56')) throw Error('Filing changed frozen challenge history');
  await box.getByRole('tab', { name: /Weekly cards/ }).click();
  await box.locator('.pc-active-row').filter({ hasText: 'Things to try this week' }).getByRole('button', { name: 'Deactivate' }).click();
  await box.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: /Open Card Box/ }).click();
  const reopened = page.getByRole('dialog', { name: 'Card Box' });
  await reopened.getByRole('tab', { name: /Weekly cards/ }).click();
  await reopened.getByRole('tab', { name: /Weekly cards 2/ }).waitFor();
  await reopened.getByRole('button', { name: 'Next card' }).click();
  await reopened.locator('.pc-rolodex-card').getByText('Things to try this week').waitFor();
  await reopened.getByRole('button', { name: 'Activate card' }).click();
  await reopened.locator('.pc-active-row').filter({ hasText: 'Things to try this week' }).waitFor();
  await reopened.getByRole('button', { name: 'Close' }).click();
  await page.screenshot({ path: `/tmp/life-punch-feedback-${viewport.width}.png`, fullPage: true });

  await page.getByRole('button', { name: 'Start my own card' }).click();
  const create = page.getByRole('dialog', { name: 'Create card' });
  await create.getByPlaceholder('Morning ritual').fill('Morning walk');
  await create.getByPlaceholder('Something worth doing').fill('Walk outside');
  await create.getByRole('button', { name: 'Start my own card' }).click();
  await page.getByText('Explore a sample card box').waitFor({ state: 'hidden' });
  if (await page.getByText('THE LONG GAME').count()) throw Error('Unused long-game panel remained');
  const challengeAction = page.getByRole('button', { name: /Add a personal challenge/ });
  await challengeAction.waitFor();
  const actionAnimation = await challengeAction.evaluate(element => getComputedStyle(element).animationName);
  if (viewport.width === 390 && actionAnimation !== 'none') throw Error('Reduced-motion challenge action wiggles');
  if (viewport.width === 1440 && actionAnimation !== 'pc-invite') throw Error('Challenge action wiggle is missing');
  const keyboardSlot = page.locator('.pc-daily .pc-slot').first();
  await keyboardSlot.focus(); await page.keyboard.press('Space');
  await page.locator('.pc-daily .pc-slot.is-done').first().waitFor();
  await page.keyboard.press('Space');
  await page.locator('.pc-daily .pc-slot:not(.is-done)').first().waitFor();
  await challengeAction.click();
  const challenge = page.getByRole('dialog', { name: 'Create challenge' });
  await challenge.getByText('28 prospective punches').waitFor();
  await challenge.getByRole('button', { name: 'Start challenge' }).click();
  await page.getByText('My four-week challenge').first().waitFor();
  if (await challengeAction.count()) throw Error('Challenge action remained during personal challenge');
  await page.reload();
  await page.getByRole('button', { name: /Open Card Box/ }).waitFor();
  await page.getByRole('button', { name: /Open Card Box/ }).click();
  const personalBox = page.getByRole('dialog', { name: 'Card Box' });
  const personalRow = personalBox.locator('.pc-active-row').filter({ hasText: 'Morning walk' });
  await personalRow.getByRole('button', { name: 'Deactivate' }).click();
  await personalBox.locator('.pc-rolodex-card').getByText('Morning walk').waitFor();
  await personalBox.getByRole('button', { name: 'Close' }).click();
  await page.reload();
  await page.getByRole('button', { name: /Open Card Box/ }).click();
  await page.getByRole('dialog', { name: 'Card Box' }).getByRole('button', { name: 'Activate card' }).click();
  await page.getByRole('dialog', { name: 'Card Box' }).locator('.pc-active-row').filter({ hasText: 'Morning walk' }).waitFor();
  await page.getByRole('dialog', { name: 'Card Box' }).getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Settings and backup' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download JSON' }).click();
  const backup = await downloadPromise;
  const backupPath = `/tmp/punch-feedback-backup-${viewport.width}.json`;
  await backup.saveAs(backupPath);
  await page.getByLabel('Restore from JSON').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await page.getByRole('alert').getByText('Unsupported or incomplete backup.').waitFor();
  await page.getByLabel('Restore from JSON').setInputFiles(backupPath);
  await page.getByText('Ready to replace local data:').waitFor();
  await page.getByRole('button', { name: 'Confirm replacement' }).click();
  await page.getByText('My four-week challenge').first().waitFor();
  if (errors.length) throw Error(errors.join('\n'));
  console.log('PASS', viewport.width, 'combined card, mechanical sound, contextual actions, Card Box, takeover, backup');
  await context.close();
}
await browser.close();
