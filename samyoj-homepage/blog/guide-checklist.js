document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-guide-checklist]').forEach(function (panel) {
    const boxes = Array.from(panel.querySelectorAll('input[type=checkbox]'));
    const status = panel.querySelector('[role=status]');
    const progress = panel.querySelector('progress');
    function update() {
      const count = boxes.filter(box => box.checked).length;
      progress.value = count;
      status.textContent = count + ' of ' + boxes.length + ' checks complete';
    }
    boxes.forEach(box => box.addEventListener('change', update));
    panel.querySelector('button').addEventListener('click', function () {
      boxes.forEach(box => { box.checked = false; });
      update();
    });
    update();
  });
});