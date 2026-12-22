/**
 * Client half of the income tax bundle.
 *
 * Registers one left sidebar icon (sidebar.panellist) and a matching central
 * panel (main, keyed by PANEL_ID). Three calculation modes are supported:
 * monthly (monthly withholding table), cumulative withholding (annual table)
 * and annual settlement (annual table). Inputs persist to localStorage.
 */
window.__ModuleLoader__.load({
  id: '@oakzhong/dsh-income-tax',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    const NS = 'dsh-income-tax'
    const PANEL_ID = 'income-tax'
    const STYLE_ID = 'dsh-income-tax/css'
    const STORAGE_KEY = 'dsh-income-tax.inputs.v1'

    // 月度税率表（按月换算后的综合所得税率表）
    const MONTHLY_BRACKETS = [
      { limit: 3000, rate: 0.03, quick: 0 },
      { limit: 12000, rate: 0.10, quick: 210 },
      { limit: 25000, rate: 0.20, quick: 1410 },
      { limit: 35000, rate: 0.25, quick: 2660 },
      { limit: 55000, rate: 0.30, quick: 4410 },
      { limit: 80000, rate: 0.35, quick: 7160 },
      { limit: Infinity, rate: 0.45, quick: 15160 },
    ]
    // 年度税率表（综合所得适用，累计预扣法与年度汇算通用）
    const ANNUAL_BRACKETS = [
      { limit: 36000, rate: 0.03, quick: 0 },
      { limit: 144000, rate: 0.10, quick: 2520 },
      { limit: 300000, rate: 0.20, quick: 16920 },
      { limit: 420000, rate: 0.25, quick: 31920 },
      { limit: 660000, rate: 0.30, quick: 52920 },
      { limit: 960000, rate: 0.35, quick: 85920 },
      { limit: Infinity, rate: 0.45, quick: 181920 },
    ]

    const zh = {
      title: '个税计算器',
      subtitle: '中国个人所得税测算：按月预扣、累计预扣、年度汇算。',
      modeMonthly: '按月计算',
      modeCumulative: '累计预扣法',
      modeAnnual: '年度汇算',
      income: '收入',
      incomeMonth: '月收入（税前）',
      incomeYear: '全年收入（税前）',
      social: '三险一金',
      socialMonth: '三险一金（每月）',
      socialYear: '三险一金（全年）',
      other: '其他扣除',
      otherMonth: '其他扣除（每月）',
      otherYear: '其他扣除（全年）',
      months: '累计月份',
      basic: '基本减除费用',
      special: '专项附加扣除',
      specialDetail: '专项附加扣除明细',
      specialHint: '按标准填写，自动汇总为每月扣除额',
      childEdu: '子女教育（孩子数 × 2000/月）',
      infant: '3岁以下婴幼儿照护（孩子数 × 2000/月）',
      housing: '住房',
      housingNone: '无',
      housingLoan: '住房贷款利息 1000/月',
      housingRent1500: '住房租金 1500/月（直辖市/省会/计划单列）',
      housingRent1100: '住房租金 1100/月（市辖区人口>100万）',
      housingRent800: '住房租金 800/月（市辖区人口≤100万）',
      elderly: '赡养老人',
      elderlyNone: '无',
      elderlyShared: '非独生子女分摊 1500/月',
      elderlyOnly: '独生子女 3000/月',
      eduCont: '继续教育（学历 400/月）',
      specialOther: '其他专项附加（元/月）',
      result: '计算结果',
      taxable: '应纳税所得额',
      rate: '适用税率',
      quick: '速算扣除数',
      tax: '应纳税额',
      taxThisMonth: '本月应预扣预缴',
      taxCumulative: '累计应纳税额',
      afterTax: '税后收入',
      effectiveRate: '实际税负率',
      monthlyNote: '采用月度税率表（按月换算后的综合所得税率表）',
      cumulativeNote: '采用年度税率表，累计减除费用按 5000 元 × 月份计算',
      annualNote: '采用年度税率表，全年减除费用 60000 元',
      viewTable: '查看税率表',
      hideTable: '收起税率表',
      tableTitleMonth: '月度税率表（综合所得）',
      tableTitleYear: '年度税率表（综合所得）',
      level: '级数',
      range: '应纳税所得额区间',
      rateCol: '税率',
      quickCol: '速算扣除数',
      reset: '重置',
      saved: '输入已保存到本机',
      disclaimer: '结果为估算，实际税额以税务机关汇算为准。',
      yuan: '元',
    }
    const en = {
      title: 'Income tax calculator',
      subtitle: 'China individual income tax: monthly, cumulative withholding and annual settlement.',
      modeMonthly: 'Monthly',
      modeCumulative: 'Cumulative',
      modeAnnual: 'Annual',
      income: 'Income',
      incomeMonth: 'Monthly income (gross)',
      incomeYear: 'Annual income (gross)',
      social: 'Social insurance & fund',
      socialMonth: 'Social insurance & fund (monthly)',
      socialYear: 'Social insurance & fund (annual)',
      other: 'Other deductions',
      otherMonth: 'Other deductions (monthly)',
      otherYear: 'Other deductions (annual)',
      months: 'Months elapsed',
      basic: 'Basic deduction',
      special: 'Special additional deductions',
      specialDetail: 'Special deduction breakdown',
      specialHint: 'Filled to standard; summed into a monthly amount',
      childEdu: 'Children education (count × 2,000/mo)',
      infant: 'Infant care under 3 (count × 2,000/mo)',
      housing: 'Housing',
      housingNone: 'None',
      housingLoan: 'Housing loan interest 1,000/mo',
      housingRent1500: 'Rent 1,500/mo (major city)',
      housingRent1100: 'Rent 1,100/mo (urban pop. >1M)',
      housingRent800: 'Rent 800/mo (urban pop. ≤1M)',
      elderly: 'Supporting elderly',
      elderlyNone: 'None',
      elderlyShared: 'Shared (non-only child) 1,500/mo',
      elderlyOnly: 'Only child 3,000/mo',
      eduCont: 'Continuing education (degree 400/mo)',
      specialOther: 'Other special deduction (yuan/mo)',
      result: 'Result',
      taxable: 'Taxable income',
      rate: 'Applicable rate',
      quick: 'Quick deduction',
      tax: 'Tax payable',
      taxThisMonth: 'Withheld this month',
      taxCumulative: 'Cumulative tax',
      afterTax: 'After-tax income',
      effectiveRate: 'Effective tax rate',
      monthlyNote: 'Monthly rate table (converted comprehensive income table)',
      cumulativeNote: 'Annual rate table; basic deduction 5,000 × months',
      annualNote: 'Annual rate table; annual basic deduction 60,000',
      viewTable: 'View rate table',
      hideTable: 'Hide rate table',
      tableTitleMonth: 'Monthly rate table (comprehensive income)',
      tableTitleYear: 'Annual rate table (comprehensive income)',
      level: 'Level',
      range: 'Taxable income range',
      rateCol: 'Rate',
      quickCol: 'Quick deduction',
      reset: 'Reset',
      saved: 'Inputs saved locally',
      disclaimer: 'Estimate only; actual tax is subject to final tax authority settlement.',
      yuan: 'CNY',
    }

    let t = (key) => (zh[key] || key)
    const num = (v) => { const n = Number(v); return isFinite(n) && n > 0 ? n : 0 }
    const money = (n) => (Number(n) || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100
    const pct = (n) => ((Number(n) || 0) * 100).toFixed(2) + '%'

    function bracketFor(taxable, brackets) {
      for (const b of brackets) if (taxable <= b.limit) return b
      return brackets[brackets.length - 1]
    }
    function taxOf(taxable, brackets) {
      if (taxable <= 0) return 0
      const b = bracketFor(taxable, brackets)
      return Math.max(0, taxable * b.rate - b.quick)
    }

    // ---------------------------------------------------------- storage ----
    const DEFAULT_INPUTS = {
      mode: 'monthly', income: '', social: '', other: '', months: '12',
      childEdu: '0', infant: '0', housing: 'none', elderly: 'none',
      eduCont: false, specialOther: '0',
    }
    function readInputs() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return DEFAULT_INPUTS
        const p = JSON.parse(raw)
        return { ...DEFAULT_INPUTS, ...(p && typeof p === 'object' ? p : {}) }
      } catch (_) { return DEFAULT_INPUTS }
    }
    function writeInputs(v) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(v)) } catch (_) {}
    }

    // ----------------------------------------------------------- styles ----
    const css = `
.dshTax-root{display:flex;flex-direction:column;height:100%;box-sizing:border-box;padding:20px 22px 28px;gap:14px;overflow:hidden;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base)}
.dshTax-head{display:flex;flex-direction:column;gap:4px;flex:0 0 auto}
.dshTax-title{font-size:20px;font-weight:600;line-height:1.3}
.dshTax-sub{font-size:12px;color:var(--dsw-alias-label-secondary)}
.dshTax-modes{display:inline-flex;padding:3px;border-radius:10px;background:var(--dsw-alias-bg-layer-2);align-self:flex-start;flex:0 0 auto}
.dshTax-mode{border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:13px;padding:7px 15px;border-radius:8px;cursor:pointer;font-family:inherit}
.dshTax-mode:hover{color:var(--dsw-alias-label-primary)}
.dshTax-mode-on{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font-weight:600}
.dshTax-cols{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:16px;flex:1 1 auto;min-height:0}
.dshTax-form{overflow-y:auto;padding-right:4px;display:flex;flex-direction:column;gap:12px}
.dshTax-section{padding:14px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dshTax-sectionTitle{font-size:13px;font-weight:600;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between}
.dshTax-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dshTax-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.dshTax-field.full{grid-column:1/-1}
.dshTax-label{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.dshTax-input,.dshTax-select{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;outline:none;font-family:inherit}
.dshTax-input:focus,.dshTax-select:focus{border-color:var(--dsw-alias-brand-primary)}
.dshTax-inputNum{font-variant-numeric:tabular-nums}
.dshTax-detailToggle{border:0;background:transparent;color:var(--dsw-alias-brand-primary);font-size:12px;cursor:pointer;padding:0;font-family:inherit}
.dshTax-detail{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px;padding-top:12px;border-top:1px dashed var(--dsw-alias-border-l1)}
.dshTax-check{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--dsw-alias-label-primary);cursor:pointer}
.dshTax-check input{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary)}
.dshTax-sumLine{display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-top:12px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.dshTax-sumVal{font-weight:600;color:var(--dsw-alias-brand-primary);font-variant-numeric:tabular-nums}
.dshTax-result{overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.dshTax-card{padding:14px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dshTax-cardTitle{font-size:13px;font-weight:600;margin-bottom:10px}
.dshTax-hero{padding:16px;border-radius:10px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.dshTax-heroLabel{font-size:11px;opacity:.85}
.dshTax-heroVal{font-size:28px;font-weight:700;line-height:1.2;margin-top:4px;font-variant-numeric:tabular-nums}
.dshTax-heroSub{font-size:11px;opacity:.85;margin-top:6px}
.dshTax-row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:6px 0;font-size:12.5px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dshTax-row:last-child{border-bottom:0}
.dshTax-rowLabel{color:var(--dsw-alias-label-secondary)}
.dshTax-rowVal{font-variant-numeric:tabular-nums;font-weight:600;text-align:right}
.dshTax-note{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.dshTax-table{width:100%;border-collapse:collapse;font-size:11px;margin-top:8px}
.dshTax-table th,.dshTax-table td{padding:5px 6px;text-align:left;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dshTax-table th{color:var(--dsw-alias-label-secondary);font-weight:600}
.dshTax-table td{font-variant-numeric:tabular-nums}
.dshTax-foot{display:flex;align-items:center;justify-content:space-between;flex:0 0 auto;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dshTax-reset{border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;padding:5px 10px;border-radius:7px;cursor:pointer;font-family:inherit}
.dshTax-reset:hover{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}
.dshTax-sidebar{display:block;width:100%;height:100%}
@media(max-width:760px){.dshTax-cols{grid-template-columns:1fr;overflow-y:auto}.dshTax-form,.dshTax-result{overflow:visible}}
`
    function installStyles() {
      if (typeof document === 'undefined') return () => {}
      const existing = document.querySelector('style[data-plugin-css="' + STYLE_ID + '"]')
      if (existing) return () => {}
      const style = document.createElement('style')
      style.dataset.plugin = NS
      style.dataset.pluginCss = STYLE_ID
      style.textContent = css
      document.head.appendChild(style)
      return () => { style.remove() }
    }

    // ------------------------------------------------------------- icons ----
    function SidebarIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 20
      return h('svg', {
        className: 'dshTax-sidebar', viewBox: '0 0 24 24', width: size, height: size,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        style: { opacity: props.active ? 1 : 0.82 },
      },
        h('rect', { x: 4, y: 3, width: 16, height: 18, rx: 2.5 }),
        h('path', { d: 'M4 8h16' }),
        h('path', { d: 'M8 12h8M8 16h5' }),
        h('circle', { cx: 17, cy: 16.5, r: 2.6 }),
        h('path', { d: 'M17 14.8v1.7l1.2.9' })
      )
    }

    // -------------------------------------------------------------- field ----
    function NumField({ label, value, onChange, full }) {
      return h('div', { className: 'dshTax-field' + (full ? ' full' : '') },
        h('label', { className: 'dshTax-label' }, label),
        h('input', {
          className: 'dshTax-input dshTax-inputNum', type: 'number', inputMode: 'decimal',
          min: '0', step: '0.01', value: value,
          onChange: (e) => onChange(e.target.value),
        })
      )
    }

    // -------------------------------------------------------------- panel ----
    function TaxPanel() {
      const [f, setF] = useState(readInputs)
      const [showDetail, setShowDetail] = useState(false)
      const [showTable, setShowTable] = useState(false)
      const first = useRef(true)
      useEffect(() => {
        if (first.current) { first.current = false; return }
        writeInputs(f)
      }, [f])
      const set = useCallback((key, value) => setF((prev) => ({ ...prev, [key]: value })), [])

      const isAnnual = f.mode === 'annual'
      const isCumulative = f.mode === 'cumulative'

      const housingAmt = { none: 0, loan: 1000, rent1500: 1500, rent1100: 1100, rent800: 800 }[f.housing] || 0
      const elderlyAmt = { none: 0, elderlyShared: 1500, elderlyOnly: 3000 }[f.elderly] || 0
      const specialMonthly =
        num(f.childEdu) * 2000 + num(f.infant) * 2000 + housingAmt + elderlyAmt +
        (f.eduCont ? 400 : 0) + num(f.specialOther)

      const calc = useMemo(() => {
        if (f.mode === 'monthly') {
          const income = num(f.income)
          const basic = 5000
          const taxable = r2(Math.max(0, income - basic - num(f.social) - num(f.other) - specialMonthly))
          const bracket = bracketFor(taxable, MONTHLY_BRACKETS)
          const tax = r2(taxOf(taxable, MONTHLY_BRACKETS))
          return {
            income, basic, taxable, bracket, tax, taxThisMonth: tax, cumulativeTax: 0,
            afterTax: r2(income - tax), brackets: MONTHLY_BRACKETS,
            note: t('monthlyNote'), tableTitle: t('tableTitleMonth'),
          }
        }
        if (f.mode === 'cumulative') {
          const m = Math.max(1, Math.min(12, Math.round(num(f.months) || 1)))
          const monthlyIncome = num(f.income)
          const basic = 5000 * m
          const specialTotal = specialMonthly * m
          const socialTotal = num(f.social) * m
          const otherTotal = num(f.other) * m
          const cumulativeIncome = monthlyIncome * m
          const taxable = r2(Math.max(0, cumulativeIncome - basic - socialTotal - specialTotal - otherTotal))
          const bracket = bracketFor(taxable, ANNUAL_BRACKETS)
          const cumulativeTax = r2(taxOf(taxable, ANNUAL_BRACKETS))
          // Previous month's cumulative tax; the difference is this month's withholding.
          const pm = m - 1
          let previousTax = 0
          if (pm > 0) {
            const pmTaxable = Math.max(0, monthlyIncome * pm - 5000 * pm - socialTotal / m * pm - specialTotal / m * pm - otherTotal / m * pm)
            previousTax = taxOf(pmTaxable, ANNUAL_BRACKETS)
          }
          const taxThisMonth = r2(Math.max(0, cumulativeTax - previousTax))
          return {
            income: cumulativeIncome, basic, taxable, bracket, tax: taxThisMonth,
            taxThisMonth, cumulativeTax, afterTax: r2(cumulativeIncome - cumulativeTax),
            brackets: ANNUAL_BRACKETS, note: t('cumulativeNote'), tableTitle: t('tableTitleYear'),
          }
        }
        // annual settlement
        const income = num(f.income)
        const basic = 60000
        const specialYear = specialMonthly * 12
        const taxable = r2(Math.max(0, income - basic - num(f.social) - num(f.other) - specialYear))
        const bracket = bracketFor(taxable, ANNUAL_BRACKETS)
        const tax = r2(taxOf(taxable, ANNUAL_BRACKETS))
        return {
          income, basic, taxable, bracket, tax, taxThisMonth: tax, cumulativeTax: 0,
          afterTax: r2(income - tax), brackets: ANNUAL_BRACKETS,
          note: t('annualNote'), tableTitle: t('tableTitleYear'),
        }
      }, [f, specialMonthly])

      const effective = calc.income > 0 ? calc.tax / calc.income : 0

      const rateTable = h('table', { className: 'dshTax-table' },
        h('thead', null, h('tr', null,
          h('th', null, t('level')), h('th', null, t('range')),
          h('th', null, t('rateCol')), h('th', null, t('quickCol')))),
        h('tbody', null, calc.brackets.map((b, i) => {
          const prev = i === 0 ? 0 : calc.brackets[i - 1].limit
          const range = b.limit === Infinity
            ? '> ' + money(prev)
            : money(prev) + ' – ' + money(b.limit)
          return h('tr', { key: i },
            h('td', null, String(i + 1)), h('td', null, range),
            h('td', null, pct(b.rate)), h('td', null, money(b.quick)))
        }))
      )

      return h('div', { className: 'dshTax-root' },
        h('div', { className: 'dshTax-head' },
          h('div', { className: 'dshTax-title' }, t('title')),
          h('div', { className: 'dshTax-sub' }, t('subtitle'))
        ),
        h('div', { className: 'dshTax-modes' },
          [['monthly', 'modeMonthly'], ['cumulative', 'modeCumulative'], ['annual', 'modeAnnual']].map(([key, label]) =>
            h('button', {
              key, type: 'button',
              className: 'dshTax-mode' + (f.mode === key ? ' dshTax-mode-on' : ''),
              onClick: () => set('mode', key),
            }, t(label))
          )
        ),
        h('div', { className: 'dshTax-cols' },
          h('div', { className: 'dshTax-form' },
            h('div', { className: 'dshTax-section' },
              h('div', { className: 'dshTax-sectionTitle' }, t('income')),
              h('div', { className: 'dshTax-grid' },
                h(NumField, {
                  label: isAnnual ? t('incomeYear') : t('incomeMonth'),
                  value: f.income, onChange: (v) => set('income', v),
                }),
                isCumulative
                  ? h(NumField, { label: t('months'), value: f.months, onChange: (v) => set('months', v) })
                  : null,
                h(NumField, {
                  label: isAnnual ? t('socialYear') : t('socialMonth'),
                  value: f.social, onChange: (v) => set('social', v),
                }),
                h(NumField, {
                  label: isAnnual ? t('otherYear') : t('otherMonth'),
                  value: f.other, onChange: (v) => set('other', v),
                })
              )
            ),
            h('div', { className: 'dshTax-section' },
              h('div', { className: 'dshTax-sectionTitle' },
                h('span', null, t('special')),
                h('button', {
                  type: 'button', className: 'dshTax-detailToggle',
                  onClick: () => setShowDetail((v) => !v),
                }, (showDetail ? '▴ ' : '▾ ') + t('specialDetail'))
              ),
              showDetail
                ? h('div', { className: 'dshTax-detail' },
                    h(NumField, { label: t('childEdu'), value: f.childEdu, onChange: (v) => set('childEdu', v) }),
                    h(NumField, { label: t('infant'), value: f.infant, onChange: (v) => set('infant', v) }),
                    h('div', { className: 'dshTax-field' },
                      h('label', { className: 'dshTax-label' }, t('housing')),
                      h('select', { className: 'dshTax-select', value: f.housing, onChange: (e) => set('housing', e.target.value) },
                        [['none', 'housingNone'], ['loan', 'housingLoan'], ['rent1500', 'housingRent1500'], ['rent1100', 'housingRent1100'], ['rent800', 'housingRent800']].map(([val, lb]) =>
                          h('option', { key: val, value: val }, t(lb))
                        )
                      )
                    ),
                    h('div', { className: 'dshTax-field' },
                      h('label', { className: 'dshTax-label' }, t('elderly')),
                      h('select', { className: 'dshTax-select', value: f.elderly, onChange: (e) => set('elderly', e.target.value) },
                        [['none', 'elderlyNone'], ['elderlyShared', 'elderlyShared'], ['elderlyOnly', 'elderlyOnly']].map(([val, lb]) =>
                          h('option', { key: val, value: val }, t(lb))
                        )
                      )
                    ),
                    h('label', { className: 'dshTax-check' },
                      h('input', { type: 'checkbox', checked: !!f.eduCont, onChange: (e) => set('eduCont', e.target.checked) }),
                      t('eduCont')
                    ),
                    h(NumField, { label: t('specialOther'), value: f.specialOther, onChange: (v) => set('specialOther', v) })
                  )
                : h('div', { className: 'dshTax-note' }, t('specialHint')),
              h('div', { className: 'dshTax-sumLine' },
                h('span', null, t('special') + '（每月）'),
                h('span', { className: 'dshTax-sumVal' }, money(specialMonthly))
              )
            )
          ),
          h('div', { className: 'dshTax-result' },
            h('div', { className: 'dshTax-hero' },
              h('div', { className: 'dshTax-heroLabel' }, isCumulative ? t('taxThisMonth') : t('tax')),
              h('div', { className: 'dshTax-heroVal' }, money(calc.tax)),
              h('div', { className: 'dshTax-heroSub' }, t('yuan') + ' · ' + calc.note)
            ),
            h('div', { className: 'dshTax-card' },
              h('div', { className: 'dshTax-cardTitle' }, t('result')),
              h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('taxable')), h('span', { className: 'dshTax-rowVal' }, money(calc.taxable))),
              h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('basic')), h('span', { className: 'dshTax-rowVal' }, money(calc.basic))),
              h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('rate')), h('span', { className: 'dshTax-rowVal' }, pct(calc.bracket.rate))),
              h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('quick')), h('span', { className: 'dshTax-rowVal' }, money(calc.bracket.quick))),
              isCumulative ? h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('taxCumulative')), h('span', { className: 'dshTax-rowVal' }, money(calc.cumulativeTax))) : null,
              h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('afterTax')), h('span', { className: 'dshTax-rowVal' }, money(calc.afterTax))),
              h('div', { className: 'dshTax-row' }, h('span', { className: 'dshTax-rowLabel' }, t('effectiveRate')), h('span', { className: 'dshTax-rowVal' }, pct(effective)))
            ),
            h('div', { className: 'dshTax-card' },
              h('button', {
                type: 'button', className: 'dshTax-detailToggle',
                onClick: () => setShowTable((v) => !v),
              }, (showTable ? '▴ ' : '▾ ') + (showTable ? t('hideTable') : t('viewTable'))),
              showTable
                ? h('div', null,
                    h('div', { className: 'dshTax-note', style: { marginTop: 8 } }, calc.tableTitle),
                    rateTable
                  )
                : null
            )
          )
        ),
        h('div', { className: 'dshTax-foot' },
          h('span', null, t('disclaimer')),
          h('button', {
            type: 'button', className: 'dshTax-reset',
            onClick: () => setF({ ...DEFAULT_INPUTS, mode: f.mode }),
          }, t('reset'))
        )
      )
    }

    // -------------------------------------------------------------- apply ----
    function apply(ctx) {
      ctx.effect(() => installStyles(), 'dsh-income-tax: styles')
      if (ctx.locale !== undefined) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-income-tax: dictionaries')
        t = ctx.locale.bind(NS)
      }
      ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 21,
        label: () => t('title'),
        locale: NS,
      }, SidebarIcon)), 'dsh-income-tax: sidebar entry')
      ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
      }, TaxPanel)), 'dsh-income-tax: panel')
    }

    return { inject: ['slots', 'locale'], apply }
  },
})
