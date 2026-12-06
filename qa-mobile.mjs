export default async function run(page, ui) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1500);

  const result = await page.evaluate(() => {
    const smallInputs = [...document.querySelectorAll('input,select,textarea')]
      .filter(i => parseFloat(getComputedStyle(i).fontSize) < 16)
      .map(i => i.name || i.id || i.type);
    return {
      smallInputs,
      scrollWidth: document.documentElement.scrollWidth,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  });

  // Scroll gradually so scroll-reveal animations fire, then screenshot the join form.
  await page.evaluate(() => {
    const el = document.querySelector('#join');
    if (el) el.scrollIntoView({ block: 'start' });
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'qa-join.png', clip: { x: 0, y: 0, width: 390, height: 844 } });

  // Screenshot the stats strip just under the hero.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const el = document.querySelector('.stats-strip');
    if (el) el.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: 'qa-stats.png', clip: { x: 0, y: 0, width: 390, height: 844 } });

  // Events section
  await page.evaluate(() => {
    const el = document.querySelector('#events');
    if (el) el.scrollIntoView({ block: 'start' });
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: 'qa-events.png', clip: { x: 0, y: 0, width: 390, height: 844 } });

  return result;
}
