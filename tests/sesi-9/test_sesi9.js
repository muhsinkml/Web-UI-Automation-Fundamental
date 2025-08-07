const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const chrome = require('selenium-webdriver/chrome');

describe('Google Search Test', function () {
    let driver;

    it('Visit SauceDemo dan cek page title', async function () {
        options = new chrome.Options();
        options.addArguments('--incognito'); // option ke chrome supaya gaada popup password nya
        driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();

        await driver.get('https://www.saucedemo.com');
        const title = await driver.getTitle();

        // assert: memastikan object sama persis
        assert.strictEqual(title, 'Swag Labs');

        // inputs
        let inputUsername = await driver.findElement(By.css('[data-test="username"]'))
        let inputPassword = await driver.findElement(By.xpath('//*[@data-test="password"]'))
        let buttonLogin = await driver.findElement(By.className('submit-button btn_action'))
        await inputUsername.sendKeys('standard_user')
        await inputPassword.sendKeys('secret_sauce')
        await buttonLogin.click()
        
        // tunggu element tampil
        let buttonCart = await driver.wait(
            until.elementLocated(By.xpath('//*[@data-test="shopping-cart-link"]')), 
            20000
        );
        await driver.wait(until.elementIsVisible(buttonCart), 10000, 'Shopping cart harus tampil');
        
        // assert: elememt ada
        await buttonCart.isDisplayed()

        // assert: text dalam element benar
        let textAppLogo = await driver.findElement(By.className('app_logo'))
        let logotext = await textAppLogo.getText()
        assert.strictEqual(logotext, 'Swag Labs')
        await driver.sleep(10000)

        // dropdown search
        let dropdownSort = await driver.findElement(By.xpath('//*[@data-test="product-sort-container"]'))
        await dropdownSort.click()
        let option = await driver.findElement(By.xpath('//option[text()="Price (low to high)"]'));
        await option.click();
        await driver.sleep(10000)

        await driver.quit();
    });

   it('Urutkan produk dari harga terendah dan tambahkan semua ke keranjang', async function () {
    const options = new chrome.Options();
    options.addArguments('--incognito');

    const driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

    try {
        // 1. Login
        await driver.get('https://www.saucedemo.com');
        await driver.findElement(By.css('[data-test="username"]')).sendKeys('standard_user');
        await driver.findElement(By.css('[data-test="password"]')).sendKeys('secret_sauce');
        await driver.findElement(By.css('[data-test="login-button"]')).click();

        // 2. Tunggu halaman produk
        await driver.wait(until.elementLocated(By.className('inventory_list')), 10000);

        // 3. Klik dropdown sort > pilih "Price (low to high)"
        const sortDropdown = await driver.findElement(By.css('[data-test="product-sort-container"]'));
        await sortDropdown.click();

        const optionLowToHigh = await driver.findElement(By.xpath('//option[text()="Price (low to high)"]'));
        await optionLowToHigh.click();

        await driver.sleep(10000); // beri waktu UI update

        // 4. Tambahkan semua produk ke keranjang (urut setelah sorting)
        const allAddButtons = await driver.findElements(By.css('button.btn_inventory'));
        for (let btn of allAddButtons) {
            await btn.click();
        }

        // 5. Verifikasi badge jumlah produk
        const cartBadge = await driver.findElement(By.className('shopping_cart_badge'));
        const badgeText = await cartBadge.getText();
        assert.strictEqual(parseInt(badgeText), allAddButtons.length);

        // 6. Masuk ke halaman keranjang
        await driver.findElement(By.css('.shopping_cart_link')).click();
        await driver.wait(until.elementLocated(By.className('cart_list')), 10000);

        // 7. Ambil dan tampilkan nama produk di keranjang
        const cartItems = await driver.findElements(By.className('inventory_item_name'));
        const productNames = [];
        for (let item of cartItems) {
            productNames.push(await item.getText());
        }

        console.log('Produk berhasil ditambahkan ke keranjang sesuai urutan harga (low to high)');
        console.log('Produk di keranjang:', productNames);

        // 8. Verifikasi jumlah produk
        assert.strictEqual(productNames.length, allAddButtons.length);

    } finally {
        await driver.sleep(10000);
        await driver.quit();
    }
});

});
