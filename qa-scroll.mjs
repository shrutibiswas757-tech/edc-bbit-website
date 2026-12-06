export default async function run(page, ui) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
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
    const items = [...document.querySelectorAll('[data-scroll-reveal]')];
    const stuck = items
      .filter(el => parseFloat(getComputedStyle(el).opacity) < 0.9)
      .map(el => (el.className || el.tagName).toString().slice(0, 60));
    return {
      totalRevealItems: items.length,
      stuckInvisible: stuck,
      stuckCount: stuck.length,
      visibleCount: items.filter(el => parseFloat(getComputedStyle(el).opacity) >= 0.9).length,
    };
  });

  await page.screenshot({ path: 'qa-join2.png', clip: { x: 0, y: 0, width: 390, height: 844 } });
  return result;
}
