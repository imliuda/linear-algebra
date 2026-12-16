// Long, unnumbered readings have section bookmarks within a single page.
export function trackReading(id: string, label: string) {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('#side-children-' + id + ' a')];
  const topics = links.map(link=>document.getElementById(link.hash.slice(1))!);
  const actLinks = [...document.querySelectorAll<HTMLAnchorElement>('.act-path a, .review-path a')];
  const starts = actLinks.map(a=>links.findIndex(link=>link.hash===a.hash));
  let current = -1;
  let pending = false;
  function updateTopic() {
    pending = false;
    const line = Math.min(innerHeight * .32, 260);
    let index = 0;
    for (let i=1; i<topics.length; i++) {
      if (topics[i].getBoundingClientRect().top > line) break;
      index = i;
    }
    if (index === current) return;
    if (current >= 0) links[current].removeAttribute('aria-current');
    current = index;
    links[index].setAttribute('aria-current', 'location');
    actLinks.forEach((link,i)=>{
      if (starts[i] <= index && index < (starts[i+1] ?? links.length)) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    try {
      localStorage.setItem('la-last-page', JSON.stringify({
        path: location.pathname + (index ? links[index].hash : ''),
        title: label + ' · ' + links[index].textContent!.trim(),
      }));
    } catch {}
  }
  function trackSection() {
    if (!pending) requestAnimationFrame(updateTopic);
    pending = true;
  }
  function openExperiment() {
    let target = document.getElementById(location.hash.slice(1));
    if (target instanceof HTMLDetailsElement) {
      let box: HTMLDetailsElement | null = target;
      while (box) {
        box.open = true;
        box = box.parentElement?.closest('details') ?? null;
      }
      target.scrollIntoView({block: 'start',behavior:'instant'});
    }
    current = -1;
    links.forEach(link=>link.removeAttribute('aria-current'));
    trackSection();
  }
  // A page can change height when an experiment or a worked solution opens.
  const body = document.querySelector('.article-body');
  if (body) new ResizeObserver(trackSection).observe(body);
  openExperiment();
  window.addEventListener('pageshow', openExperiment);
  window.addEventListener('hashchange', openExperiment);
  window.addEventListener('scroll', trackSection, {passive:true});
  window.addEventListener('resize', trackSection);
}
