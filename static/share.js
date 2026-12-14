// Progressive enhancement: the Share button only appears when the browser can
// share (Web Share API) or at least copy the link. Without JS the page still works.
const button = document.querySelector('[data-share]');

if (button && (navigator.share || navigator.clipboard)) {
  const label = button.querySelector('span');
  const original = label.textContent;
  const data = { title: document.title, url: location.href };
  button.hidden = false;

  button.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(data.url);
        label.textContent = button.dataset.copiedLabel;
        setTimeout(() => (label.textContent = original), 2000);
      }
    } catch (error) {
      if (error.name !== 'AbortError') console.error(error);
    }
  });
}
