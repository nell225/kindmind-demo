function revealCareAnswer() {
  if (window.location.hash !== '#cleaning-guide') return;
  const answer = document.getElementById('cleaning-guide');
  if (answer instanceof HTMLDetailsElement) answer.open = true;
}
revealCareAnswer();
window.addEventListener('hashchange', revealCareAnswer);
document.addEventListener('shopify:section:load', revealCareAnswer);
