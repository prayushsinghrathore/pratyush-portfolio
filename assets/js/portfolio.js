(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const node = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  };

  // Keep the real photo visible if the second portrait cannot load.
  const face = $('#portrait-faces');
  const [photo, avatar] = face.querySelectorAll('img');
  const toggle = $('.portrait-switch');
  const enableSwitch = () => { toggle.hidden = false; };
  if (avatar.complete && avatar.naturalWidth) enableSwitch();
  else avatar.addEventListener('load', enableSwitch, { once: true });
  toggle.addEventListener('click', () => {
    const illustrated = face.classList.toggle('illustrated');
    photo.setAttribute('aria-hidden', String(illustrated));
    avatar.setAttribute('aria-hidden', String(!illustrated));
    toggle.querySelector('img').src = illustrated ? photo.src : avatar.src;
    toggle.querySelector('span').textContent = illustrated ? 'Photo' : '3D avatar';
    toggle.setAttribute('aria-label', illustrated ? 'Show original photo' : 'Show 3D avatar');
  });

  // Résumé and repository text are inserted as text nodes, never as markup.
  function link(text, url) {
    const a = node('a', text);
    a.href = url;
    if (a.protocol === 'https:') {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    } else if (!['mailto:', 'tel:'].includes(a.protocol)) return node('span', text);
    return a;
  }
  function entry(name, subtitle) {
    const details = node('details');
    details.append(node('summary', name));
    if (subtitle) details.append(node('p', subtitle));
    return details;
  }
  const norm = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
  let model = ResumeSync.merge(null, FALLBACK, EXTRAS);
  let repos = [];

  function renderProjects() {
    const list = $('#projects-list');
    const previous = [...list.children];
    const focused = previous.find(el => el.contains(document.activeElement));
    const focusIndex = focused ? [...focused.querySelectorAll('summary,a')].indexOf(document.activeElement) : -1;
    const expanded = new Set(previous.filter(el => el.open).map(el => el.firstChild.textContent));
    const known = new Map(repos.map(repo => [norm(repo.name), repo]));
    const projects = model.projects.map(project => {
      const repoName = project.links.github?.replace(/\/$/, '').split('/').pop();
      const match = known.get(norm(repoName || project.name)) || known.get(norm(project.name));
      if (!match) return project;
      known.delete(norm(match.name));
      return {...project, links: {...project.links, github: match.html_url}};
    });
    for (const repo of known.values()) {
      projects.push({ name: repo.name, summary: repo.description, tech: [repo.language].filter(Boolean),
        links: {github: repo.html_url, demo: repo.homepage} });
    }
    list.replaceChildren(...projects.map((project, index) => {
      const detail = entry(project.name, project.summary);
      const paragraphs = project.description ?? project.bullets ?? [];
      for (const paragraph of paragraphs) {
        if (paragraph && paragraph !== project.summary) detail.append(node('p', paragraph, 'project-copy'));
      }
      detail.open = previous.length ? expanded.has(project.name) : index < 3;
      if (project.tech.length) detail.append(node('p', project.tech.join(' · '), 'tech'));
      for (const [key, text] of [['github', 'Source code ↗'], ['demo', 'Live demo ↗']]) {
        const url = project.links[key];
        if (!/^https:\/\//i.test(url)) continue;
        const report = /^https:\/\/github\.com\/[^/]+\/future-?interns/i.test(url);
        const a = link(report ? 'View report files ↗' : text, url);
        a.className = 'text-link';
        detail.append(a);
      }
      return detail;
    }));
    if (focused) {
      const updated = [...list.children].find(el => el.firstChild.textContent === focused.firstChild.textContent);
      updated?.querySelectorAll('summary,a')[focusIndex]?.focus({preventScroll: true});
    }
  }
  function render() {
    const profile = { ...SITE, ...model.profile };
    document.querySelectorAll('[data-link]').forEach(a => { a.href = profile[a.dataset.link]; });
    $('#contacts').replaceChildren(
      link(profile.email, 'mailto:' + profile.email),
      link(profile.emailAlt, 'mailto:' + profile.emailAlt),
      link(profile.phone, 'tel:' + profile.phone.replace(/[^+\d]/g, '')),
      link('LinkedIn ↗', profile.linkedin),
      link('GitHub ↗', profile.githubUrl)
    );
    $('#stack').replaceChildren(...model.skills.map(group => {
      const item = node('article');
      item.append(node('h3', group.category), node('p', group.items.join(' · ')));
      return item;
    }));
    const expandedRoles = [...document.querySelectorAll('#roles details[open]')].map(el => el.firstChild.textContent);
    $('#roles').replaceChildren(...model.experience.map(role => {
      const detail = entry(role.role + ' · ' + role.org, role.period);
      detail.open = $('#roles').children.length ? expandedRoles.includes(detail.firstChild.textContent) : !role.org.includes('Future');
      const ul = node('ul');
      ul.append(...role.bullets.map(text => node('li', text)));
      detail.append(ul);
      return detail;
    }));
    $('#education').replaceChildren(...model.education.map(item =>
      node('p', [item.institute, item.detail, item.year].filter(Boolean).join(' · '))));
    $('#awards').replaceChildren(...model.achievements.map(item =>
      node('p', [item.title, item.year].filter(Boolean).join(' · '))));
    renderProjects();
  }
  render();
  ResumeSync.resolve(blob => {
    const url = URL.createObjectURL(blob);
    document.querySelectorAll('.download').forEach(a => { a.href = url; });
  }).then(result => {
    if (result) {
      model = result;
      render();
    }
  });

  async function fetchProjects() {
    const response = await fetch('https://api.github.com/users/' + SITE.github + '/repos?sort=pushed&per_page=100',
      { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    repos = data.filter(repo => !repo.fork && !repo.archived && !repo.private &&
      ![SITE.github, 'pratyush-portfolio', 'localrepo'].includes(repo.name) &&
      (repo.language || repo.description));
    renderProjects();
  }
  if (SITE.features.githubStats) fetchProjects().catch(error => console.warn('Using saved projects.', error.message));

  const form = $('form');
  form.elements.access_key.value = SITE.formKey;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('button');
    const status = form.querySelector('[role=status]');
    submit.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), signal: AbortSignal.timeout(15000) });
      if (!response.ok || !(await response.json()).success) throw new Error();
      status.textContent = 'Thanks! Your message was sent.';
      form.reset();
    } catch {
      status.textContent = 'Delivery could not be confirmed. You can email me directly.';
    } finally {
      submit.disabled = false;
    }
  });
})();
