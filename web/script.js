/* Small, progressive enhancements. The page also works without JavaScript. */
document.querySelectorAll('.copy-btn').forEach(button => {
  const original = button.textContent;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Copied';
      button.classList.add('copied');
    } catch {
      button.textContent = 'Select & copy';
    }
    setTimeout(() => {
      button.textContent = original;
      button.classList.remove('copied');
      button.disabled = false;
    }, 1600);
  });
});
