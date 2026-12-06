export default async function run(page, ui) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:8080/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);

  // Inspect what's actually at #join before trusting a screenshot
  const info = await page.evaluate(() => {
    const sec = document.querySelector('#join');
    if (!sec) return { found: false };
    const r = sec.getBoundingClientRect();
    const form = document.querySelector('#student-join-form');
    const fw = document.querySelector('.join-form-wrapper');
    const vis = el => {
      if (!el) return null;
      const s = getComputedStyle(el);
      return { opacity: s.opacity, display: s.display, transform: s.transform, visibility: s.visibility };
    };
    return {
      found: true,
      rect: { top: r.top, height: r.height },
      section: vis(sec),
      formWrapper: vis(fw),
      formExists: !!form,
      scrollY: window.scrollY,
      docHeight: document.documentElement.scrollHeight,
    };
  });

  await page.evaluate(() => {
    const el = document.querySelector('#join');
    if (el) el.scrollIntoView({ block: 'start' });
  });
  await page.waitForTimeout(1600);

  const after = await page.evaluate(() => {
    const fw = document.querySelector('.join-form-wrapper');
    const s = fw && getComputedStyle(fw);
    return {
      scrollY: window.scrollY, wrapperOpacity: s && s.opacity, wrapperVisible: s && s.visibility,
      wrapperRect: fw && JSON.stringify(fw.getBoundingClientRect())
    };
  });

  await page.screenshot({ path: 'qa-join.png', clip: { x: 0, y: 0, width: 390, height: 844 } });
  return { info, after };
}
