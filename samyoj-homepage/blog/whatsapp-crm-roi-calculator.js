function estimate(values) {
  const [ads, platform, ops, leads, sales, baseline, margin] = values;
  if (values.some(v => !Number.isFinite(v) || v < 0 || v > 1e10) ||
      ![leads, sales, baseline].every(Number.isInteger) || sales > leads || baseline > leads)
    return null;
  const cost = ads + platform + ops;
  const gain = (sales - baseline) * margin;
  return { cost, net: gain - cost, roi: cost ? 100 * (gain - cost) / cost : null,
    extra: margin ? Math.ceil(cost / margin) : null, perLead: leads ? cost / leads : null };
}
(function () {
  const box = document.getElementById('roi-inputs');
  const out = document.getElementById('roi-result');
  const money = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:2});
  const amount = x => x === null ? 'N/A' : money.format(x);
  function render() {
    const fields = Array.from(box.querySelectorAll('input'));
    const result = fields.every(x => x.validity.valid) && estimate(fields.map(x => x.valueAsNumber));
    if (!result) {
      out.textContent = 'Fill every field with a non-negative value. Use whole counts. Sales in each group cannot exceed qualified leads.';
      return;
    }
    const {cost, net, roi, extra, perLead} = result;
    out.textContent = [
      'Estimated ROI  ' + (roi === null ? 'undefined with zero cost' : roi.toLocaleString('en-IN',{maximumFractionDigits:2}) + '%'),
      'Net return  ' + amount(net), 'Total cost  ' + amount(cost), 'Cost per lead  ' + amount(perLead),
      'Extra sales to break even  ' + (extra === null ? 'requires positive profit per sale' : extra.toLocaleString('en-IN')) +
      (extra !== null && extra + fields[5].valueAsNumber > fields[3].valueAsNumber ? ' (more than this group can generate)' : '')
    ].join('\n');
  }
  box.addEventListener('input', render);
  document.getElementById('roi-reset').addEventListener('click', function () {
    box.querySelectorAll('input').forEach(x => { x.value = x.defaultValue; });
    render();
  });
  render();
})();