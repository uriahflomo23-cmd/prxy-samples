// PRXY Designs sample form. system.js checks the fields first (and stops the submit when one fails);
// when they pass, this stops the browser too, so nothing is ever sent, and the status line says what the
// owner's real site would do. The fields have no names, so even a submit without script carries nothing.
document.querySelectorAll('form[data-sample-form]').forEach(form => {
  form.addEventListener('submit', e => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    const status = form.querySelector('[data-form-status]');
    if (status) status.textContent = 'This is a sample. On your real site, this goes straight to your phone.';
  });
});
