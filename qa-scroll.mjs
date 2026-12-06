export default async function run(page, ui) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8090/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);

  // Realistic continuous scroll to the bottom of the page
  await page.evaluate(async () => {
    const step = 400;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise(r => setTimeout(r, 60));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(1200);

  const result = await page.evaluate(() => {
    const items = [...document.querySelectorAll('[data-scroll-reveal], .reveal-item, [class*=reveal]')];
    const stuck = items
      .filter(el => parseFloat(getComputedStyle(el).opacity) < 0.9)
      .map(el => (el.className || el.tagName).toString().slice(0, 60));
    const smallInputs = [...document.querySelectorAll('input,select,textarea')]
      .filter(i => parseFloat(getComputedStyle(i).fontSize) < 16)
      .map(i => i.name || i.id || i.type);
    return {
      totalRevealItems: items.length,
      stuckInvisible: stuck,
      stuckCount: stuck.length,
      smallInputs,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      docHeight: document.documentElement.scrollHeight,
    };
  });

  // Screenshots: hero, join form, events
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'qa2-hero.png', clip: { x: 0, y: 0, width: 390, height: 844 } });
  await page.evaluate(() => document.querySelector('#join')?.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'qa2-join.png', clip: { x: 0, y: 0, width: 390, height: 844 } });
  await page.evaluate(() => document.querySelector('#events')?.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'qa2-events.png', clip: { x: 0, y: 0, width: 390, height: 844 } });
  return result;
}
