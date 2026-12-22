# Income Tax Calculator (dsh-income-tax)

A China personal income tax calculator in the DSH sidebar. Supports monthly withholding, cumulative withholding, and annual settlement — your inputs are saved locally so you don't retype them.

## Installation

### Option 1: Search & install in dsh-market (recommended)

If you already have the **dsh-market** plugin installed and configured, this is the easiest way:

1. Open DSH's **Plugins** page and go to **dsh-market** (the **Discover** tab).
2. Type the plugin name **Income Tax Calculator** (or `dsh-income-tax`) in the search box.
3. Find the matching card, click **Install**, and confirm the source shown in the dialog.
4. Once installed, open **Income Tax Calculator** from the left sidebar.

> If the Discover tab has no plugin index yet, add one first: **Plugins** page → **Experimental plugins** → turn on **Custom plugin index** → **Discover** tab (next to **Installed**) → **Add index source**, then enter:
> ```
> https://gougou1993.github.io/gougou1993-dsh-plugin-index-repo/index.json
> ```
> An index source belongs to the current profile. Only use URLs you trust; the confirmation dialog shows the version's source (npm package and registry).

### Option 2: Command line (CLI / source environment)

If you run DSH from the command line, install it as a bundle into a profile (pnpm does the work under the hood):

```sh
dsh plugin --profile desktop add @oakzhong/dsh-income-tax
```

- Replace `desktop` with your profile name.
- Then start with `dsh --profile desktop`; uninstall with `dsh plugin --profile desktop remove @oakzhong/dsh-income-tax`.

> Requires Node.js 24.22.3+ and DSH 0.2.x. The package declares `dsh.bundle`, so installation adds it to the profile's bundle list automatically.

## What you can do

- **Three methods**: monthly withholding, cumulative withholding, and annual settlement — covering common salary tax scenarios.
- **Special deductions**: child education, infant care, housing loan/rent, elderly support, continuing education, and other — enter details and they're summed automatically.
- **Clear results**: taxable income, tax rate, quick deduction, tax payable, after-tax income and effective tax rate at a glance.
- **Tax brackets**: one click to view the applicable seven-tier progressive table.
- **Auto-save**: inputs persist locally and restore on reopen; one-click reset.
- **Bilingual**: follows DSH's language setting (Chinese / English).

## Getting started

1. Open **Income Tax Calculator** from the DSH left sidebar.
2. Pick a calculation method (monthly / cumulative / annual).
3. Enter income (pre-tax), social insurance & housing fund, and other deductions; expand special deductions as needed.
4. Results show on the right; click "Tax table" to see the applicable brackets.

> A note at the bottom reminds you that the actual tax is subject to the tax authority's final settlement.

## Three calculation methods

- **Monthly**: uses the monthly tax table, basic deduction 5,000 CNY/month.
- **Cumulative withholding**: uses the annual table, cumulative deduction = 5,000 × months; shows this month's withholding plus cumulative tax.
- **Annual settlement**: uses the annual table, full-year deduction 60,000 CNY.

Both monthly and annual tables have seven progressive tiers, with rate and quick deduction selected automatically.

## Special additional deductions

- Child education: number of children × 2,000 CNY/month
- Infant care (under 3): number of children × 2,000 CNY/month
- Housing: loan interest 1,000 CNY/month, or rent 1,500 / 1,100 / 800 CNY/month by city
- Elderly support: non-only-child share 1,500 CNY/month, or only child 3,000 CNY/month
- Continuing education: 400 CNY/month
- Other: a custom CNY/month amount

## Results

Taxable income, basic deduction, applicable rate, quick deduction, tax payable (this month's withholding in cumulative mode), cumulative tax (cumulative mode only), after-tax income, and effective tax rate.
