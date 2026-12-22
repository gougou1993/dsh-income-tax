# DSH Income Tax Calculator

A personal income tax calculator for China, opened from the left sidebar of DSH. It supports monthly withholding, cumulative withholding and annual settlement, and keeps the entered values on the local machine.

[中文文档](./README.zh.md)

## Plugin Info

| Item | Value |
| --- | --- |
| Package name | `@oakzhong/dsh-income-tax` |
| Version | `1.0.2` |
| Entry | `index.js` (Host half, no-op); rendering lives in `client.js` |
| Type | DSH plugin bundle (Cordis patch), ES module (`"type": "module"`), private |
| Platform | `web`, loaded immediately (`dsh.client.immediately: true`) |
| Bundle patch | `cordis.patch.yml` (inserts bundle `dsh-income-tax`) |
| Locale injection | `@deepseek-ai/dsh-client-locale` |

## Tech Stack

| Technology | Role |
| --- | --- |
| React | UI rendering via `React.createElement` (no JSX build step) |
| DSH Module Loader | Client registration through `window.__ModuleLoader__.load` |
| Cordis slots & locale | `sidebar.panellist` icon, `main` panel and bilingual dictionaries |
| Native ES Modules | `"type": "module"` for both halves |
| `localStorage` | Persisting input values under `dsh-income-tax.inputs.v1` |
| CSS + DSH design tokens | Styling with `--dsw-alias-*` variables and responsive layout |
| Inline SVG | Left-sidebar icon |

## Features

### Three calculation modes

- **Monthly** — uses the monthly rate table (the comprehensive-income table converted to a monthly basis) with a basic deduction of 5,000 yuan.
- **Cumulative withholding** — uses the annual rate table, with a basic deduction of 5,000 yuan × months elapsed. The result shows this month's withholding as the difference from the previous month's cumulative tax, plus the cumulative tax.
- **Annual settlement** — uses the annual rate table with a 60,000 yuan annual basic deduction.

Monthly and annual rate tables each contain seven progressive brackets, with the applicable rate and quick deduction selected automatically.

### Special additional deductions

An expandable breakdown is summed automatically into a monthly deduction:

- Children education — number of children × 2,000 yuan/month
- Infant care under 3 — number of children × 2,000 yuan/month
- Housing — none, housing loan interest (1,000 yuan/month), or rent (1,500 / 1,100 / 800 yuan/month by city type)
- Supporting elderly — none, shared by non-only children (1,500 yuan/month), or only child (3,000 yuan/month)
- Continuing education — degree education 400 yuan/month
- Other special deduction — a custom amount in yuan/month

### Inputs

Gross income (monthly or annual), social insurance & housing fund, other deductions, and — in cumulative mode — the number of months elapsed.

### Results

Taxable income, basic deduction, applicable rate, quick deduction, tax payable (this month's withholding in cumulative mode), cumulative tax (cumulative mode only), after-tax income and effective tax rate.

### Rate table view

Toggles a table of the active rate table showing level, taxable-income range, rate and quick deduction.

### Local persistence and bilingual UI

Inputs are saved to `localStorage` and restored on the next open; a Reset button clears them. The interface ships inline Chinese and English dictionaries and registers them through the locale service, with matching locale metadata in `locale/`. An estimate disclaimer notes that the actual tax is subject to final settlement by the tax authority.

## Directory Structure

```
dsh-income-tax/
├── index.js            # Host half (no-op apply)
├── client.js           # Client half: sidebar entry, panel UI, calculation logic
├── cordis.patch.yml    # Cordis bundle patch inserting dsh-income-tax
├── locale/
│   ├── zh.json         # Chinese meta title and description
│   └── en.json         # English meta title and description
├── icon.svg            # Plugin icon asset
├── package.json        # Package manifest and DSH bundle/client config
├── README.md           # This document (English)
└── README.zh.md        # Chinese documentation
```

## Installation & Usage

Install and enable this plugin bundle in DSH. The Host half is intentionally empty; the `cordis.patch.yml` patch registers the bundle as `dsh-income-tax`, and the web client loads immediately.

Once loaded, open the calculator from its icon in the left sidebar. Choose a calculation mode, fill in income, social insurance & fund and other deductions, expand the special additional deductions section if needed, and read the results on the right. Use the rate-table toggle to inspect the applied brackets. Values persist locally between sessions; use Reset to restore defaults.
