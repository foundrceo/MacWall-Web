# Ad account country, currency, and time zone

Decision date: 30 November 2026
Account on screen: MacWall Ads (`act=1440439521411288`)
Dialog: Add payment information. The dialog says location and currency cannot be changed once set.

## What was on screen

- Country/region: India
- Currency: Indian Rupee, locked to that country
- Time zone: New York (GMT-05:00)
- Next had not been pressed

## Decision

Do not press Next while the country is India.

The payer is OG APPS, LLC, with a US bank. The ad account country has to match that company, not the city where the operator lives.

Set:

| Field | Value | Why |
| --- | --- | --- |
| Country/region | United States | Matches the US company and the US bank. Unlocks USD. |
| Currency | US Dollar (USD) | Follows the country. A US card is charged in dollars, with no INR conversion on every bill. |
| Time zone | Kolkata (GMT+5:30) | The person running the ads is in India. The daily budget resets at midnight in this zone. |

Living in India does not force INR. Selecting India on this dialog does. A USD account can still target India in the ad set. Account currency is only how Meta bills the company.

Payment method, when that step opens: a card or account in the US company's name, with the US billing address. Do not enter the card from chat. An India address on a US ad account, or a US card on an India/INR account, is the mismatch that gets accounts restricted.

Stripe prices stay in USD either way ($12.99 global Pro, $4.99 India Pro). Billing the ads in USD keeps ad cost and revenue in the same currency.

## INR does not buy better ads

Checked 30 November 2026 against Meta's India GST help. The auction is the same in either currency. Cheap reach in India comes from targeting people in India, which a USD account can do.

What people call an INR benefit is tax paperwork for an Indian business:

- Meta India adds GST and TDS on accounts whose business country is India. GST on advertising is 18%. TDS is 2%, and Meta returns it as ad credit only after an Indian TAN holder files the certificate. That credit is not a discount.
- Input credit on the GST exists only with an Indian GSTIN. OG APPS, LLC has a US bank and no Indian registration, so the 18% would be an extra cost.
- UPI and Indian cards are the convenient payment methods on an INR account. A US bank paying INR is a conversion on every charge, plus a possible bank fee.

USD keeps the invoice on the US company, in the same currency as the bank and as most Stripe sales, with no Indian GST line.

## Phone verification

Use the Indian mobile that can receive the SMS, with country code +91. The number is private and does not change the USD billing. A US number works only if that phone can receive the code at the moment Meta sends it.

## US EIN on the payment form

Adding the EIN does not cut the amount Meta charges. There is no US version of the India GST credit. The EIN puts the invoices in the name of OG APPS, LLC so the spend is a company expense, and it gives the ad account a business identity. Use the LLC's EIN, not a personal SSN, and pair it with the LLC's US address. Skip it if that EIN is not at hand. Ads still run, and skipping it does not add a tax the way an India address would.
