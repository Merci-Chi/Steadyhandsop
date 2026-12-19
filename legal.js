// Without scripts all three documents remain readable through native anchors.
const documents = [...document.querySelectorAll('main > article')];
const links = document.querySelectorAll('nav a');
function showTopic(event) {
  const topic = documents.find(doc => doc.id === location.hash.slice(1)) || documents[0];
  for (const doc of documents) doc.hidden = doc !== topic;
  for (const link of links) {
    if (link.hash === '#' + topic.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
  if (event) topic.querySelector('h2').focus({preventScroll:true});
}
window.addEventListener('hashchange',showTopic);
showTopic();
if (parent !== window) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') parent.postMessage('sh-close-legal',location.origin);
  });
}
