const publications = document.getElementById('publications');
const [aboutLink, publicationsLink] = document.querySelectorAll('nav a');
function updateNavigation() {
  const onPapers = publications.getBoundingClientRect().top <= 108 ||
    (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1);
  (onPapers ? aboutLink : publicationsLink).removeAttribute('aria-current');
  (onPapers ? publicationsLink : aboutLink).setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', updateNavigation, {passive: true});
window.addEventListener('resize', updateNavigation);
updateNavigation();

const viewer = document.querySelector('dialog');
if (viewer.showModal) {
  const fullImage = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  for (const link of document.querySelectorAll('.figure')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      fullImage.src = link.href;
      caption.textContent = link.querySelector('img').alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}

const paperList = document.getElementById('paper-list');
const orderControl = document.querySelector('.paper-order');
const note = paperList.querySelector('.note');
const byYear = [...paperList.children].map(group => ({
  group,
  papers: [...group.querySelectorAll('article')]
}));

// The topic order is independent of the dates in the default view.
const topics = new Map([
  ['Brain & LLM', new Map()],
  ['AI for Science', new Map([['Biology & Medicine', []], ['Fluid Dynamics & PDEs', []]])],
  ['Graphs & Statistical Learning', new Map()]
]);
for (const {papers} of byYear) {
  for (const paper of papers) {
    const {topic = 'Other publications', subtopic = ''} = paper.dataset;
    if (!topics.has(topic)) topics.set(topic, new Map());
    const sections = topics.get(topic);
    if (!sections.has(subtopic)) sections.set(subtopic, []);
    sections.get(subtopic).push(paper);
  }
}

function makeHeading(label, level, className) {
  const head = document.createElement('div');
  head.className = className;
  const title = document.createElement(level);
  title.textContent = label;
  head.append(title);
  return head;
}

const byTopic = [];
for (const [topic, sections] of topics) {
  const group = document.createElement('div');
  group.className = 'paper-group';
  group.append(makeHeading(topic, 'h3', 'group-head'));
  const papers = [];
  for (const [label, entries] of sections) {
    if (!entries.length) continue;
    if (label) papers.push(makeHeading(label, 'h4', 'subtopic-head'));
    if (label === 'Fluid Dynamics & PDEs') {
      const year = paper => Number(paper.querySelector('time').dateTime);
      entries.sort((a, b) => year(b) - year(a));
    }
    papers.push(...entries);
  }
  if (papers.length) byTopic.push({group, papers});
}

for (const button of orderControl.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const showTopics = button.dataset.order === 'topic';
    const groups = showTopics ? byTopic : byYear;
    for (const {group, papers} of groups) group.append(...papers);
    groups[0].group.querySelector('.group-head').append(note);
    paperList.replaceChildren(...groups.map(item => item.group));
    for (const title of paperList.querySelectorAll('article[data-subtopic] h4')) {
      if (showTopics) title.setAttribute('aria-level', '5');
      else title.removeAttribute('aria-level');
    }
    for (const option of orderControl.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
  });
}
orderControl.hidden = false;
