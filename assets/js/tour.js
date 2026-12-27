(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const text = el => el?.textContent.trim() || '';
  const button = $('#listen'), player = $('#tour'), play = $('#tour-play');
  const back = $('#tour-back'), next = $('#tour-next');
  const synth = window.speechSynthesis;
  const chapters = all('main .chapter');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const projects = {
    'EchoTrace AI': 'I built EchoTrace AI to help investigators connect evidence. An analyst checks each link the AI suggests before it goes into the graph.',
    'GitForge': 'I wanted to understand how Git works, so I built GitForge in Python. You can follow a branch and see where two edits conflict.',
    'FlowForge': 'With FlowForge, teams draw an AI workflow on a canvas. When a run fails, they can replay the steps to see what went wrong.',
    'AI Log Anomaly Detection': 'My log analysis dashboard spots unusual web requests and shows when they happened alongside normal traffic.',
    'AI Resume Screener': 'My AI Resume Screener compares a resume with a job description. The score measures shared wording, not the applicant’s ability.',
    'API Security Risk Analysis': 'For my API security report, I checked how a test service handled sign-ins, public data, and errors.',
    'Web App Vulnerability Assessment': 'In my web application assessment, I documented missing browser protections and recommended a fix for each one.',
    'Phishing Email Analysis': 'In my phishing report, I explain why a suspicious link and pressure to act quickly are reasons to check who sent an email.',
    'Falcon — Aeromodelling': 'For Falcon, our radio-controlled aircraft, I worked on wing design and balance. Our team placed third in an intercollegiate competition.'
  };
  const skillLeads = {
    'Programming Languages': 'My programming languages include',
    'Frameworks & Libraries': 'For web applications, I work with',
    'Databases': 'I store and query data with',
    'Developer Tools': 'My development tools include',
    'Cyber Security': 'In security, I’ve worked with',
    'Core Concepts': 'My computer science foundations include'
  };
  const join = new Intl.ListFormat('en', {style:'long', type:'conjunction'});
  const short = line => line.length > 155 ? line.slice(0,152).replace(/\s+\S*$/, '') + '…' : line;
  // Read the rendered lists at the start of each chapter, after any PDF or GitHub refresh.
  // Never read form controls, user input, or private contact details into speech.
  function script(id) {
    const lines = [];
    const say = (words, target) => lines.push({words, target});
    switch (id) {
      case 'intro':
        say('Hi, I’m Pratyush Singh Rathore. Welcome to my portfolio!');
        say('I study engineering and computational mechanics at MNNIT Allahabad. I build developer tools and AI applications.');
        say('Let me show you how I work, what I’ve built, and how to get in touch.');
        break;
      case 'skills':
        say('Here are my technical skills. Let’s start with the tools I use to build software.');
        all('#stack article').forEach(row => {
          const category = text(row.querySelector('h3'));
          const items = text(row.querySelector('p')).split(' · ').filter(Boolean).slice(0,3);
          if (items.length) say(short((skillLeads[category] || category + '.') + ' ' + join.format(items) + '.'),row);
        });
        break;
      case 'soft-skills':
        say('My soft skills come from working with teams. Here are a few examples.');
        for (const row of all('.traits article')) say(text(row.querySelector('h3')) + '. ' + text(row.querySelector('p')), row);
        break;
      case 'projects':
        say('These are my projects. Select a title to see how I built it and explore the code or report where available.');
        for (const row of all('#projects-list details')) {
          const name = text(row.querySelector('summary'));
          const summary = text(row.querySelector('p:not(.tech)')) || text(row.querySelector('.tech'));
          say(Object.hasOwn(projects,name) ? projects[name] : short(name + '. ' + summary),row);
        }
        break;
      case 'experience':
        say('Here’s what I worked on during my internships.');
        for (const row of all('#roles details')) {
          const title = text(row.querySelector('summary'));
          if (title.includes('UKB Electronics')) say('At UKB Electronics, I tested electronic products, recorded defects, and worked with the quality team to check reliability.',row);
          else if (title.includes('Future Interns')) say('During my cybersecurity internship at Future Interns, I assessed web applications and wrote reports on security risks.',row);
          else say(short(title.replace(' · ',' at ') + '. ' + text(row.querySelector('li'))),row);
        }
        say('I’m pursuing a bachelor’s degree in engineering and computational mechanics at MNNIT Allahabad.',$('#education'));
        const awards = text($('#awards'));
        if (awards.includes('220+') && awards.includes('HackerRank')) {
          say('I’ve solved over two hundred and twenty data structures and algorithms problems and earned a HackerRank certification.',$('#awards'));
        } else say('You can find my achievements here, and download my resume for more details.',$('#awards'));
        break;
      case 'contact':
        say('I’m open to internships in software development, AI, and application security. You can email me or connect on LinkedIn.',$('#contacts'));
        say('To get in touch directly, fill in your name, email address, and message in this form.',$('form'));
        say('Select Send message to email me. Thanks for taking the tour!',$('form'));
        break;
    }
    return lines;
  }

  function englishVoice() {
    const voices = synth?.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)) || [];
    return voices.find(v => /^en[-_]IN$/i.test(v.lang)) ||
      voices.find(v => v.default) || voices.find(v => v.localService) || voices[0];
  }
  // Names sometimes arrive asynchronously. Recheck at playback without delaying the tap.
  synth?.getVoices();
  let chapter, lines, index, active, opened, voice, utterance, timer;
  let state = 'idle', resumeAt = 0;
  const playing = () => state === 'playing';
  function cancelSpeech() {
    clearTimeout(timer);
    if (utterance) {
      utterance.onboundary = utterance.onend = utterance.onerror = utterance.onstart = null;
      utterance = null;
      synth.cancel();
    }
  }
  function clearHighlight() {
    active?.classList.remove('tour-current');
    if (opened && !opened.contains(document.activeElement)) opened.open = false;
    opened = active = null;
  }
  function stop() {
    const restoreFocus = player.contains(document.activeElement);
    cancelSpeech();
    clearHighlight();
    state = 'idle';
    player.hidden = true;
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-label','Listen to portfolio');
    button.querySelector('span').textContent = 'Listen';
    if (restoreFocus) button.focus({preventScroll:true});
  }
  function controls() {
    const label = {playing:'Playing', paused:'Paused', reading:'Audio unavailable · Read with arrows'}[state];
    $('#tour-label').textContent = label + ' · ' + chapters[chapter].getAttribute('aria-label') + ' · ' + (index+1) + '/' + lines.length;
    $('#tour-caption').textContent = lines[index].words;
    back.disabled = !chapter && !index;
    next.disabled = chapter === chapters.length-1 && index === lines.length-1;
    const action = playing() ? 'Pause narration' : state === 'paused' ? 'Resume narration' : 'Retry audio';
    play.setAttribute('aria-label',action);
    play.title = action;
    play.querySelector('path').setAttribute('d',playing() ? 'M8 5v14M16 5v14' : 'M6 4v16l13-8Z');
  }
  function showLine() {
    const target = lines[index].target;
    if (active !== target) clearHighlight();
    active = target;
    if (target?.matches('details:not([open])')) {
      opened = target;
      target.open = true;
    }
    target?.classList.add('tour-current');
    const opts = {behavior:reduced.matches ? 'instant' : 'smooth',block:'start'};
    if (!target) {
      if (index === 0) chapters[chapter].scrollIntoView(opts);
      return;
    }
    const item = target.querySelector('summary') || target;
    const rect = item.getBoundingClientRect();
    const top = $('header').offsetHeight + 24;
    const bottom = player.getBoundingClientRect().top - 22;
    if (rect.top < top || rect.bottom > bottom || target.matches('details')) {
      window.scrollBy({top:rect.top - top - Math.max(0,(bottom-top-Math.min(target.offsetHeight,420))*.3),behavior:opts.behavior});
    }
  }
  function unavailable() {
    cancelSpeech();
    state = 'reading';
    controls();
  }
  function speak(continuing=false) {
    cancelSpeech();
    if (!continuing) resumeAt = 0;
    controls();
    showLine();
    if (!playing()) return;
    if (!synth || !window.SpeechSynthesisUtterance) return unavailable();
    voice ||= englishVoice();
    const words = lines[index].words.replace(/\bMNNIT/g,'M N N I T').replace(/\bUKB/g,'U K B')
      .replace(/C\+\+/g,'C plus plus').replace(/FastAPI/g,'Fast A P I').replace(/Next\.js/g,'Next J S')
      .replace(/\bAI\b/g,'A I').replace(/\bAPI\b/g,'A P I').replace(/\bresume\b/gi,'résumé');
    // Some mobile engines cancel on pause. Resume at the last spoken word
    // where boundary events are supported, or restart just the current caption.
    const offset = resumeAt;
    const current = new SpeechSynthesisUtterance(words.slice(offset));
    current.onboundary = event => {
      if (current === utterance && event.name === 'word') resumeAt = offset + event.charIndex;
    };
    utterance = current;
    if (voice) current.voice = voice;
    current.lang = voice?.lang || 'en-IN';
    current.rate = .98;
    current.onstart = () => {
      if (utterance !== current) return;
      clearTimeout(timer);
      timer = setTimeout(unavailable, 35000);
    };
    current.onerror = () => { if (utterance === current) unavailable(); };
    current.onend = () => {
      if (utterance !== current) return;
      utterance = null;
      clearTimeout(timer);
      timer = setTimeout(() => move(1),380);
    };
    timer = setTimeout(unavailable, 9000);
    try { synth.speak(current); } catch { unavailable(); }
  }
  function visit(i,fromEnd=false) {
    if (!chapters[i]) return stop();
    chapter = i;
    lines = script(chapters[i].id);
    index = fromEnd ? lines.length - 1 : 0;
    speak();
  }
  function move(by) {
    if (index + by < 0 || index + by >= lines.length) visit(chapter+by,by<0);
    else { index += by; speak(); }
  }
  function pause() {
    cancelSpeech();
    state = 'paused';
    controls();
  }
  button.onclick = () => {
    if (state !== 'idle') return stop();
    voice = englishVoice();
    state = 'playing';
    player.hidden = false;
    button.setAttribute('aria-expanded','true');
    button.setAttribute('aria-label','End portfolio tour');
    button.querySelector('span').textContent = 'End tour';
    const current = chapters.findLastIndex(el => el.getBoundingClientRect().top <= innerHeight*.43);
    visit(Math.max(0,current));
    play.focus({preventScroll:true});
  };
  play.onclick = () => {
    if (playing()) return pause();
    const continuing = state === 'paused';
    if (state === 'reading') voice = englishVoice();
    state = 'playing';
    speak(continuing);
  };
  back.onclick = () => move(-1);
  next.onclick = () => move(1);
  $('#tour-close').onclick = stop;
  function follow(id) {
    if (state === 'idle') return;
    const i = chapters.findIndex(el => el.id === id);
    if (i !== -1) visit(i);
  }
  document.addEventListener('chapterjump', e => follow(e.detail));
  addEventListener('hashchange', () => follow(location.hash.slice(1) || 'intro'));
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (link && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && link.hash === location.hash) follow(link.hash.slice(1));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state !== 'idle') stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing()) pause(); });
  $('form').addEventListener('focusin', () => { if (state !== 'idle') stop(); });
  addEventListener('pagehide',stop);
  button.hidden = false;
})();
