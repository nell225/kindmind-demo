// A private review preview. No submission, storage, or change to the store's rating.
if (document.querySelector('[data-demo-cart-state]')) {
  for (const preview of document.querySelectorAll('.km-review-demo')) {
    const form = preview.querySelector('form');
    const note = form.querySelector('textarea');
    const result = preview.querySelector('output');
    const edit = preview.querySelector('[data-edit-review]');
    const summary = preview.querySelector('summary');
    const showResult = show => {
      form.hidden = show;
      result.hidden = !show;
      edit.hidden = !show;
      summary.textContent = show ? 'Your preview' : 'Write a review';
      (show ? edit : note).focus();
    };
    note.addEventListener('input', () => note.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!note.value.trim()) {
        note.setCustomValidity('Add a few words about your build.');
        note.reportValidity();
        return;
      }
      const rating = Number(form.elements.stars.value);
      result.textContent = 'Your private preview · ' + '★'.repeat(rating) + '☆'.repeat(5-rating) + '\n' + note.value.trim();
      showResult(true);
    });
    edit.addEventListener('click', () => showResult(false));
    preview.hidden = false;
  }
}
