const express = require('express');
const puppeteer = require('puppeteer');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 10000;

app.post('/generate-invoice', async (req, res) => {
  try {
    const { product, qty, price } = req.body;

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox','--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    await page.goto('https://erp.mypos.pk/login', { waitUntil: 'networkidle2' });

    await page.type('input[name="username"]', 'salim');
    await page.type('input[name="password"]', 'Nadeem@951');

    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle2' })
    ]);

    await page.goto('https://erp.mypos.pk/pos/create', { waitUntil: 'networkidle2' });

    const inputs = await page.$$('input');
    await inputs[0].type(product);
    await inputs[1].type(qty.toString());
    await inputs[2].type(price.toString());

    await new Promise(resolve => setTimeout(resolve, 2000));

    await page.click('.btn-success');

    await browser.close();

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Automation Failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});