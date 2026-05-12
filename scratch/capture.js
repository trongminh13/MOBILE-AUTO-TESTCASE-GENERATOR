const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  console.log('Navigating to http://localhost:5173...');
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0' });
  
  console.log('Waiting for animations to finish (3 seconds)...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const destPath = '/home/dotrongminh/Documents/AI_VIN_PROJ_TEAM/A20-App-155/frontend/docs/design/landing_page.png';
  console.log('Taking screenshot...');
  await page.screenshot({ path: destPath, fullPage: true });
  
  console.log('Screenshot saved to', destPath);
  await browser.close();
})();
