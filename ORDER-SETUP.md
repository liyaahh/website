# Getting orders from your website ♡

When a shopper places an order, it will:

- appear as a new row in a Google Sheet that only you can see
- send you an email with the order details
- send the shopper a "we got your order" email, if they gave an email address

It's free and uses your own Google account. Setup takes about 10 minutes and you only do it once.

---

## Step 1: Make the order sheet

1. Go to [sheets.google.com](https://sheets.google.com) and sign in with the Google account you want orders to go to.
2. Start a **Blank spreadsheet**.
3. Name it something like **Plushies Paradise Orders** (click "Untitled spreadsheet" at the top left).

## Step 2: Add the order receiver

1. In the sheet's menu, click **Extensions → Apps Script**. A code editor opens in a new tab.
2. Delete everything in the editor (the `function myFunction() {}` part).
3. Open `order-receiver/Code.gs` from this website folder, copy **all** of it, and paste it into the editor.
4. Optional: change the settings at the top of the code.
   - `SHOP_EMAIL`: where new-order emails go. Leave it as `''` to use the account you're signed in with.
   - `SEND_CUSTOMER_EMAIL`: set it to `false` if you don't want shoppers to get a confirmation email.
   - `SHIPPING_FEES`: if you change your delivery fees in `products.js`, change them here too.
5. Click the 💾 **Save** icon. If it asks for a project name, use **Order receiver**.

## Step 3: Publish it as a web app

1. Click the blue **Deploy** button (top right), then **New deployment**.
2. Click the ⚙️ gear next to "Select type" and choose **Web app**.
3. Fill in:
   - **Description:** Orders
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**

   "Anyone" is needed so shoppers can send orders. It only lets them *add* an order; nobody can see your sheet.
4. Click **Deploy**.
5. Google asks you to **Authorize access**. Choose your account.
   - You may see "Google hasn't verified this app". That's normal for your own script: click **Advanced → Go to Order receiver (unsafe)**, then **Allow**.
   - It asks to manage your spreadsheets and send email as you. That's what it needs to add rows and send the order emails.
6. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy.../exec`.

## Step 4: Connect your website

1. Open `products.js` in VS Code.
2. Find this line:

   ```js
   const ORDER_ENDPOINT = null;
   ```

3. Change it to your link, in quotes:

   ```js
   const ORDER_ENDPOINT = 'https://script.google.com/macros/s/AKfy.../exec';
   ```

4. Save, and upload the change to your website (commit and push in VS Code).

## Step 5: Test it

1. On your website, add a plushie to the cart and check out, using your own email address.
2. Check that:
   - a new row appears in the **Orders** tab of your sheet
   - you get a "🧸 New order" email
   - the shopper email arrives in your inbox too
3. Delete the test row from the sheet.

If the website says "Couldn't place your order", see **Troubleshooting** below.

---

## Handling orders

- The **Status** column starts as **New**. Change it as you go, e.g. *Paid*, *Shipped*, *Cancelled*.
- The **Check** column says **OK** when the maths adds up. If it shows **⚠**, the order's totals didn't match and the sheet shows the corrected numbers.
- **Always compare the item prices with your price list before accepting payment.** Prices come from the shopper's browser, so someone could change them. This also matters for Cash on Delivery: confirm the total with the shopper first.
- For GCash, Maya and bank transfer, message the shopper your payment details and wait until the money arrives before shipping.
- To reply to a shopper, just reply to the new-order email. It goes to the email address they gave.
- The **Promo** and **Discount** columns show any promo code used. A **⚠** in **Check** that mentions a promo means the code wasn't valid for that order (for example it had expired), and the sheet shows the total without the discount.

## Free delivery

The free-delivery amount is also in two places that must match: `FREE_DELIVERY` in `products.js` and `FREE_DELIVERY` in `Code.gs`. If you turn it off on the website (`null`), turn it off in `Code.gs` too.

## Promo codes

Promo codes live in two places, and **both must match**:

1. `PROMO_CODES` in `products.js` (what the website accepts)
2. `PROMO_CODES` in `Code.gs` (what your sheet double-checks)

After changing `Code.gs`, update the deployment as described below. Each shopper can use a code as many times as they like: the website can't track who has used one, so for one-per-customer deals, check the sheet before confirming an order.

## Changing the receiver later

If you edit `Code.gs` in Apps Script, the website keeps using the old version until you update it:

**Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.**

This keeps the same link, so you don't need to change `products.js`. If you make a **New deployment** instead, you get a new link and must put it in `products.js` again.

## Troubleshooting

- **"Couldn't place your order":**
  - Check the link in `products.js` ends in `/exec` and is inside quotes.
  - Check **Who has access** is set to **Anyone**, not "Anyone with a Google account".
  - Open the link in your browser. It should say *order receiver is running*.
- **No email arrives:** look in Spam. Google allows about 100 emails a day on a free account, which is plenty for most small shops.
- **Something else:** in Apps Script, open **Executions** (the ☰ list icon on the left) to see recent orders and any errors.

## Privacy

The sheet holds shoppers' names, phone numbers and addresses. Keep it private: don't share the sheet, and delete old orders you no longer need. If you don't have one yet, add a privacy policy to your website saying what you collect and why.
