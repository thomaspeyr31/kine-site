// Connexion et inscription

// Renvoie le chemin demandé s'il reste sur ce site, sinon null.
// On laisse le navigateur lire l'adresse : lui seul sait que « /\autre-site.fr » mène à un autre site.
function internalPath(value) {
  if (!value.startsWith('/')) return null;
  try {
    const url = new URL(value, location.origin);
    return url.origin === location.origin ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}

(async () => {
  await App.ready;
  // Retour vers la page demandée après connexion (uniquement un chemin interne)
  const nextParam = App.params.get('next') || '';
  const home = (u) => (u?.role === 'admin' ? '/admin.html' : '/compte.html');
  const next = internalPath(nextParam);
  if (App.state.user) { location.replace(next || home(App.state.user)); return; }

  const qs = nextParam ? `?next=${encodeURIComponent(nextParam)}` : '';
  document.getElementById('to-register')?.setAttribute('href', `/inscription.html${qs}`);
  document.getElementById('to-login')?.setAttribute('href', `/connexion.html${qs}`);

  const form = document.getElementById('login-form') || document.getElementById('register-form');

  // Comptes de test affichés uniquement en développement
  const demo = document.getElementById('demo-accounts');
  if (demo && App.state.site?.isDev) {
    demo.classList.remove('hidden');
    demo.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-demo]');
      if (!btn) return;
      const [mail, pwd] = btn.dataset.demo.split('|');
      form.elements.email.value = mail;
      form.elements.password.value = pwd;
    });
  }
  const alertBox = document.getElementById('alert');
  const endpoint = form.id === 'login-form' ? '/auth/login' : '/auth/register';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await App.busy(form.querySelector('[type="submit"]'), async () => {
      try {
        const { user } = await App.api(endpoint, { method: 'POST', body: App.formData(form) });
        // nosemgrep: js-open-redirect-from-function (next est vérifié par internalPath)
        location.href = next || home(user);
      } catch (err) {
        App.showAlert(alertBox, err.message);
      }
    });
  });
})();
