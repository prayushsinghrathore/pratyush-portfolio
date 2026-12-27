/* ==========================================================================
   resume.js — runtime résumé ingestion
   --------------------------------------------------------------------------
   Parses resume.pdf in the browser with pdf.js and returns a
   structured model, so replacing the PDF updates the whole site.

   How it works
     1. lazy-load pdf.js (only if the feature is on)
     2. pull positioned text items + link annotations per page
     3. rebuild visual lines from item y-coordinates, keeping item "runs"
        (runs give us the bold-title / regular-description split for free)
     4. walk lines with a section state machine driven by the résumé's own
        typographic markers:  • entry   – sub-bullet   ∗ detail
     5. validate; anything that fails validation falls back to data.js

   Deliberately defensive: every stage is wrapped, and a bad parse degrades to
   the baked-in snapshot rather than rendering a broken page.
   ========================================================================== */

window.ResumeSync = (function () {
  'use strict';

  /* ---- markers used by the résumé's LaTeX template --------------------- */
  const BULLET = '•';   // • education / experience entry
  const ENDASH = '–';   // – experience sub-bullet, project name
  const AST    = '∗';   // ∗ project detail, achievement

  const SECTIONS = {
    'education':        'education',
    'experience':       'experience',
    'work experience':  'experience',
    'internships':      'experience',
    'personal projects':'projects',
    'projects':         'projects',
    'technical skills': 'skills',
    'skills':           'skills',
    'achievements':     'achievements',
    'achievements & certifications': 'achievements',
    'certifications':   'certifications',
    'positions of responsibility': 'leadership',
    'leadership':       'leadership'
  };

  /* ---------------------------------------------------------------- utils */
  const clean = s => (s || '')
    .replace(/ /g, ' ')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

  /* join a wrapped line: "visual-" + "ization" -> "visualization" */
  function joinWrap(a, b) {
    a = a || ''; b = clean(b);
    if (!b) return a;
    if (/[a-z]-$/.test(a)) return a.slice(0, -1) + b;
    return a ? a + ' ' + b : b;
  }

  const stripMarker = s => clean(String(s).replace(
    new RegExp('^[' + BULLET + ENDASH + AST + '\\-\\*\\u00b7\\u25cf]+\\s*'), ''));

  /* Text extractors differ in granularity: pdf.js emits font-runs (a font
     change forces a new item, so a bold title is always its own run), while
     other pipelines emit one item per word. Measure across the WHOLE document
     — a single line is not enough, since a line of long words looks like a
     font-run to a per-line test. ~6 chars/item means words, ~25 means runs. */
  function isWordLevel(lines) {
    let items = 0, chars = 0;
    lines.forEach(l => l.runs.forEach(r => { items++; chars += r.length; }));
    return items > 0 && chars / items < 11;
  }

  /* pull a date range / year out of free text when there is no right column */
  const MONTH = '(?:Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sept?|Oct|Nov|Dec)[a-z]*';
  function findPeriod(s) {
    const re = new RegExp(
      '(' + MONTH + '\\s*\\.?\\s*20\\d\\d\\s*[–—-]\\s*(?:Present|' + MONTH + '\\s*\\.?\\s*20\\d\\d)' +
      '|20\\d\\d\\s*[–—-]\\s*(?:Present|20\\d\\d)' +
      '|' + MONTH + '\\s*20\\d\\d)', 'i');
    const m = s.match(re);
    return m ? clean(m[1]) : '';
  }
  const findYear = s => (s.match(/\b(20\d\d)\b\s*$/) || [])[1]
                     || (s.match(/\b(\d(?:st|nd|rd|th))\b\s*$/i) || [])[1] || '';

  /* does this text look cut off mid-sentence? (the résumé overflows its
     right margin on the achievements block, clipping the tail) */
  function looksTruncated(s) {
    s = clean(s);
    if (!s) return true;
    if (/[.!?)]$/.test(s)) return false;
    const last = s.split(' ').pop() || '';
    return last.length <= 3 || !/[.!?]/.test(s.slice(-1));
  }

  /* ------------------------------------------------------- pdf.js loader */
  let libPromise = null;
  function loadLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (libPromise) return libPromise;
    libPromise = import(SITE.pdfjs.lib).then(lib => {
      lib.GlobalWorkerOptions.workerSrc = SITE.pdfjs.worker;
      return lib;
    });
    return libPromise;
  }

  /* -------------------------------------------------- lines from a page */
  async function readPage(page) {
    const vp  = page.getViewport({ scale: 1 });
    const tc  = await page.getTextContent();

    /* link annotations -> bands, so we can attach project URLs to their line.
       An annotation rect spans the glyph box while a text item's y is its
       baseline, which sits a few points above rect[1] — so test the baseline
       against the band (padded) instead of comparing centres. */
    let links = [];
    try {
      links = (await page.getAnnotations())
        .filter(a => a.subtype === 'Link' && a.url)
        .map(a => ({
          url: a.url,
          x:   Math.min(a.rect[0], a.rect[2]),
          lo:  Math.min(a.rect[1], a.rect[3]) - 3,
          hi:  Math.max(a.rect[1], a.rect[3]) + 3
        }));
    } catch (_) { /* annotations are optional */ }

    /* Group items into visual lines.
       Templates often draw marker glyphs (•, ∗) and right-column dates a
       point or two off the text baseline, so cluster by tolerance rather than
       bucketing on a fixed grid — a grid puts items 2pt apart into different
       rows whenever they straddle a bucket edge. Row spacing here is ~11pt,
       intra-line jitter <3pt, so 5pt separates reliably. */
    const TOL = 5;
    const all = [];
    tc.items.forEach(it => {
      if (!it.str || !it.str.trim()) return;
      all.push({ str: it.str, x: it.transform[4], y: it.transform[5], w: it.width || 0 });
    });
    all.sort((a, b) => b.y - a.y);                  // top of page first

    const groups = [];
    let g = null, prevY = 0;
    all.forEach(it => {
      /* compare against the previous item, not the group's first, so a line
         whose glyphs span more than TOL in total still stays together */
      if (!g || Math.abs(it.y - prevY) > TOL) { g = { y: it.y, items: [it] }; groups.push(g); }
      else g.items.push(it);
      prevY = it.y;
    });

    const lines = [];
    groups.forEach(grp => {
      const items = grp.items.sort((a, b) => a.x - b.x);
      const y     = grp.y;
      const split = vp.width * 0.62;                // right-hand date column
      const left  = items.filter(i => i.x <  split);
      const right = items.filter(i => i.x >= split);
      lines.push({
        y,
        x:     items[0].x,
        text:  clean(items.map(i => i.str).join('')),
        left:  clean(left.map(i => i.str).join('')),
        right: clean(right.map(i => i.str).join('')),
        runs:  items.map(i => clean(i.str)).filter(Boolean),
        links: links.filter(l => y >= l.lo && y <= l.hi)
                    .sort((a, b) => a.x - b.x).map(l => l.url)
      });
    });
    return lines;
  }

  /* ------------------------------------------------------------ parser */
  function parseLines(lines) {
    const out = {
      meta: { source: 'resume' },
      profile: {}, education: [], experience: [],
      projects: [], skills: [], achievements: [],
      certifications: [], leadership: []
    };

    let sec = 'head';
    let cur = null;          // current entry being filled
    let mode = null;         // sub-state within a section
    let skillBuf = null;
    const wordLevel = isWordLevel(lines);
    out.meta.granularity = wordLevel ? 'word' : 'run';

    const flushSkill = () => {
      if (!skillBuf) return;
      const items = skillBuf.raw.split(skillBuf.raw.includes('|') ? '|' : ',').map(clean).filter(Boolean);
      if (items.length) out.skills.push({ category: skillBuf.category, items });
      skillBuf = null;
    };

    /* a marker glyph can land on its own line when baselines jitter —
       fold it forward onto the line it belongs to */
    const markerOnly = new RegExp('^[' + BULLET + ENDASH + AST + '\\-\\*\\s]+$');
    const src = [];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i], nx = lines[i + 1];
      if (markerOnly.test(ln.text) && nx && Math.abs(nx.y - ln.y) < 9) {
        nx.text  = ln.text + nx.text;
        nx.left  = ln.text + nx.left;
        nx.runs  = [ln.text].concat(nx.runs);
        continue;
      }
      src.push(ln);
    }

    for (const ln of src) {
      const t = ln.text;
      if (!t) continue;

      /* --- section header? ------------------------------------------- */
      const key = t.toLowerCase().replace(/[^a-z& ]/g, '').trim();
      if (SECTIONS[key] && t.length < 44) {
        flushSkill();
        sec  = SECTIONS[key];
        cur  = null;
        mode = null;
        continue;
      }

      const c0     = t[0];
      const isEnt  = c0 === BULLET;
      const isSub  = c0 === ENDASH || /^[-−]\s/.test(t);
      const isDet  = c0 === AST || c0 === '*';

      switch (sec) {

        /* ---------------------------------------------------- header */
        case 'head': {
          const p = out.profile;
          const phone = t.match(/\+91[ -]?(?:\d[ -]?){10}/);
          if (phone) p.phone = phone[0].trim();
          for (const url of ln.links || []) {
            if (/^mailto:[\w.+-]+@[\w.-]+$/i.test(url)) {
              const mail = url.slice(7);
              if (!p.email) p.email = mail;
              else if (p.email !== mail) p.emailAlt = mail;
            }
            if (/^https:\/\/(www\.)?linkedin\.com\/in\//i.test(url)) p.linkedin = url;
            if (/^https:\/\/github\.com\/[\w-]+\/?$/i.test(url)) p.githubUrl = url;
          }
          if (!p.name && /^[A-Z][A-Z\s.]{8,}$/.test(ln.left)) p.name = clean(ln.left);
          const roll = t.match(/Roll\s*No\.?:?\s*([0-9]+)/i);
          if (roll) p.rollNo = roll[1];
          if (/^BTech|^B\.?\s?Tech/i.test(ln.left) && !p.degree) {
            p.degree = clean(ln.left).replace(/^BTech-?\s*/i, 'B.Tech — ');
          }
          if (/National Institute of Technology/i.test(ln.left) && !p.institute) {
            p.institute = clean(ln.left).replace(/,\s*Prayagraj$/i, '');
          }
          break;
        }

        /* ------------------------------------------------- education */
        case 'education': {
          const looksInst = /Institute|School|University|College|Vidyalaya|Academy/i.test(ln.left);
          if (isEnt || (looksInst && !isSub && !isDet)) {
            const leftTxt = stripMarker(ln.left);
            cur = {
              institute: clean(leftTxt.replace(/\s*\b(20\d\d|\d(?:st|nd|rd|th))\s*$/i, '')),
              year: ln.right || findYear(leftTxt),
              detail: '', meta: ''
            };
            out.education.push(cur);
          } else if (cur && !cur.detail) {
            let d = clean(ln.left), meta = clean(ln.right);
            if (!meta) {                             /* no right column — dig it out */
              const m = d.match(/(CPI:?\s*[\d.]+|Percentage:?\s*[\d.]+%?|CGPA:?\s*[\d.]+)\s*$/i);
              if (m) { meta = m[1]; d = clean(d.slice(0, -m[1].length)); }
            }
            cur.detail = d.replace(/^BTech-?\s*/i, 'B.Tech — ');
            cur.meta   = meta.replace(/^CPI:?\s*/i, 'CPI ')
                             .replace(/^CGPA:?\s*/i, 'CGPA ')
                             .replace(/^Percentage:?\s*/i, '');
            if (/^\d+(\.\d+)?$/.test(cur.meta)) cur.meta += '%';
          }
          break;
        }

        /* ------------------------------------------------ experience */
        case 'experience': {
          if (isEnt) {
            cur = { role: stripMarker(ln.left) || stripMarker(ln.text), org: '', period: '', bullets: [] };
            out.experience.push(cur);
            mode = 'await-org';
          } else if (cur && mode === 'await-org' && !isSub) {
            let org = clean(ln.left);
            let period = clean(ln.right);
            if (!period) {                            /* no right column */
              period = findPeriod(ln.text);
              if (period) org = clean(org.replace(period, ''));
            }
            cur.org = org.replace(/[–—-]\s*$/, '').trim();
            cur.period = period;
            mode = 'bullets';
          } else if (cur && isSub) {
            cur.bullets.push(stripMarker(t));
            mode = 'bullets';
          } else if (cur && cur.bullets.length) {
            /* wrapped continuation of the previous bullet */
            const i = cur.bullets.length - 1;
            cur.bullets[i] = joinWrap(cur.bullets[i], t);
          }
          break;
        }

        /* -------------------------------------------------- projects */
        case 'projects': {
          if (isSub) {                              /* – ProjectName  2026 */
            const leftTxt = stripMarker(ln.left);
            cur = {
              name: clean(leftTxt.replace(/\s*\b20\d\d\s*$/, '')),
              year: clean(ln.right).match(/20\d\d/)?.[0] || findYear(leftTxt),
              summary: '', tech: [], bullets: [], links: {}
            };
            out.projects.push(cur);
            mode = 'await-summary';
          } else if (cur && isDet) {
            const body = stripMarker(t);
            const tech = body.match(/^Tools?\s*&?\s*Technolog(?:y|ies)\s*:?\s*(.+)$/i);
            const lnk  = /^Links?\s*:/i.test(body);
            if (tech) {
              cur.tech = tech[1].split(/[,|]/).map(clean).filter(Boolean);
              mode = 'tech';
            } else if (lnk) {
              (ln.links || []).forEach(u => {
                if (/github\.com/i.test(u)) cur.links.github = u;
                else cur.links.demo = u;
              });
              mode = 'links';
            } else {
              cur.bullets.push(body);
              mode = 'bullet';
            }
          } else if (cur && mode === 'await-summary') {
            /* belt-and-braces: if the year drifted onto this row, reclaim it */
            let s = clean(t);
            const ym = s.match(/^\s*(20\d\d)\s+/);
            if (ym) { cur.year = cur.year || ym[1]; s = clean(s.slice(ym[0].length)); }
            cur.summary = s;
            mode = 'summary';
          } else if (cur) {
            /* continuation line — attach to whatever we were filling */
            if (mode === 'bullet' && cur.bullets.length) {
              const i = cur.bullets.length - 1;
              cur.bullets[i] = joinWrap(cur.bullets[i], t);
            } else if (mode === 'tech') {
              cur.tech = cur.tech.concat(clean(t).split(/[,|]/).map(clean).filter(Boolean));
            } else if (mode === 'summary') {
              cur.summary = joinWrap(cur.summary, t);
            }
          }
          break;
        }

        /* ---------------------------------------------------- skills */
        case 'skills': {
          const m = t.match(/^([A-Za-z][A-Za-z&/ +]{2,40}?)\s*:\s*(.+)$/);
          if (m) {
            flushSkill();
            skillBuf = { category: clean(m[1]), raw: clean(m[2]) };
          } else if (skillBuf) {
            skillBuf.raw = skillBuf.raw.replace(/\|\s*$/, '') + ' | ' + clean(t);
          }
          break;
        }

        /* --------------------------------------- achievements / certs */
        case 'achievements':
        case 'certifications':
        case 'leadership': {
          if (isDet || isEnt || isSub) {
            const body = stripMarker(t);
            const runs = ln.runs.map(stripMarker).filter(Boolean);
            /* The template sets the title bold and the description regular with
               no space between them, so the two arrive glued: "…InternCompleted
               a software…". With font-runs the split is exact — the title is
               its own run. With word-level items we have to infer it from the
               lowercase→uppercase seam, which is imperfect because CamelCase
               brands ("HackerRank") contain the same signal; merge() realigns
               those against the curated titles afterwards. */
            let title = '', desc = '';
            const seam = wordLevel ? body.match(/^(.{4,68}?[a-z)])([A-Z].*)$/) : null;
            if (!wordLevel && runs.length > 1 && runs[0].length > 3 && runs[0].length < 70) {
              title = runs[0];
              desc  = clean(runs.slice(1).join(' '));
            } else if (seam) {
              title = clean(seam[1]);
              desc  = clean(seam[2]);
            } else {
              title = body;
            }
            const yr = findYear(body) || clean(ln.right).match(/20\d\d/)?.[0] || '';
            desc = clean(desc.replace(/\b20\d\d\s*$/, ''));
            title = clean(title.replace(/\b20\d\d\s*$/, ''));
            const entry = { title, desc, year: yr, truncated: looksTruncated(desc) };
            if (sec === 'leadership') out.leadership.push({ role: title, org: '', note: desc });
            else if (sec === 'certifications') out.certifications.push({ name: title, issuer: '', year: yr, note: desc });
            else out.achievements.push(entry);
            cur = entry;
          } else if (cur && cur.desc !== undefined) {
            cur.desc = joinWrap(cur.desc, t);
            cur.truncated = looksTruncated(cur.desc);
          }
          break;
        }
      }
    }
    flushSkill();
    return out;
  }

  /* -------------------------------------------------------- validation */
  function validate(d) {
    const problems = [];
    if (!d.skills.length)                      problems.push('no skill categories');
    if (d.skills.length && d.skills.every(s => s.items.length < 2))
                                               problems.push('skill categories look empty');
    if (!d.projects.length)                    problems.push('no projects');
    if (d.projects.some(p => !p.name))         problems.push('unnamed project');
    if (!d.experience.length)                  problems.push('no experience');
    if (!d.education.length)                   problems.push('no education');
    return problems;
  }

  /* ------------------------------------------------------------- merge */
  function merge(parsed, fb, ex) {
    const base = parsed || fb;
    const pick = (a, b) => (a && a.length ? a : b);

    const data = {
      meta:       Object.assign({}, base.meta),
      profile:    Object.assign({}, fb.profile, base.profile || {}),
      education:  pick(base.education,  fb.education),
      experience: pick(base.experience, fb.experience),
      skills:     pick(base.skills,     fb.skills),
      achievements: pick(base.achievements, fb.achievements),
      leadership: pick((base.leadership || []).filter(l => l.role), ex.leadership),
      about:      ex.about,
      traits:     ex.traits
    };

    /* Achievements: two repairs, in order.
       1. realign — the title/description boundary is inferred, and a CamelCase
          brand can fool it ("Hacker" + "Rank Certified…"). The curated titles
          are ground truth, so if title+desc starts with one, re-cut there.
       2. restore — the résumé overflows its right margin here, clipping the end
          of each line (description tail + year) out of the PDF text layer. */
    const nk = s => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    data.achievements = data.achievements.map(a => {
      /* 1 — realign against a curated title */
      const glued = clean((a.title || '') + ' ' + (a.desc || ''));
      const gk    = nk(glued);
      const hit   = fb.achievements.find(f => nk(f.title).length >= 6 &&
                                             gk.startsWith(nk(f.title)));
      if (hit) {
        const need = nk(hit.title).length;
        let n = 0, i = 0;
        while (i < glued.length && n < need) { if (/[a-z0-9]/i.test(glued[i])) n++; i++; }
        a = Object.assign({}, a, { title: hit.title, desc: clean(glued.slice(i)) });
        a.truncated = looksTruncated(a.desc);
      }
      /* 2 — restore the clipped tail and year from the curated copy */
      const stem = nk(a.title).slice(0, 10);
      const m = stem && fb.achievements.find(f => nk(f.title).startsWith(stem));
      if (!m) return a;
      return Object.assign({}, a, {
        desc: a.truncated ? m.desc : (a.desc || m.desc),
        year: a.year || m.year
      });
    });

    /* projects: résumé first (authoritative), then curated extras, deduped */
    const norm = s => (s || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
    const seen = new Set();
    const merged = [];
    (data.meta.source === 'resume' ? base.projects : fb.projects).forEach(p => {
      const fbm = fb.projects.concat(ex.projects).find(f => norm(f.name) === norm(p.name));
      const m = Object.assign({}, fbm || {}, p);
      m.featured = true;
      /* keep curated links/accent when the PDF gave us none */
      if (fbm) {
        if (norm(p.name) === 'airesumescreener') m.name = fbm.name;
        m.links  = Object.assign({}, fbm.links, p.links && Object.keys(p.links).length ? p.links : {});
        m.accent = m.accent || fbm.accent;
        m.glyph  = m.glyph  || fbm.glyph;
      }
      seen.add(norm(m.name));
      merged.push(m);
    });
    ex.projects.forEach(p => {
      if (seen.has(norm(p.name))) return;
      seen.add(norm(p.name));
      merged.push(Object.assign({ featured: false }, p));
    });
    data.projects = merged;

    /* certifications: résumé-derived, then curated, deduped */
    const certs = [];
    const cseen = new Set();
    (base.certifications || []).concat(ex.certifications).forEach(c => {
      const k = norm(c.name);
      if (!k || cseen.has(k)) return;
      cseen.add(k); certs.push(c);
    });
    data.certifications = certs;

    return data;
  }

  /* -------------------------------------------------------------- public */
  async function load(source) {
    const lib = await loadLib();
    const input = typeof source === 'string' ? {url: source} : {data: source};
    const task = lib.getDocument(input);
    try {
      const doc = await task.promise;
      const lines = [];
      for (let i = 1; i <= doc.numPages; i++) {
        lines.push(...await readPage(await doc.getPage(i)));
      }
      const parsed = parseLines(lines);
      parsed.meta.pages = doc.numPages;
      parsed.meta.problems = validate(parsed);
      return parsed;
    } finally {
      await task.destroy();
    }
  }

  function githubRaw(link) {
    const url = new URL(link);
    if (url.protocol !== 'https:') throw new Error('Expected an HTTPS résumé URL');
    if (url.hostname === 'github.com') {
      const parts = url.pathname.split('/');
      if (parts[3] !== 'blob' || parts.length < 6) throw new Error('Expected a GitHub file link');
      parts.splice(3, 1);
      url.pathname = parts.join('/');
      url.hostname = 'raw.githubusercontent.com';
    }
    if (url.hostname !== 'raw.githubusercontent.com') throw new Error('Expected a GitHub PDF');
    url.search = '';
    url.hash = '';
    return url.href;
  }

  async function fetchPdf(url) {
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(9000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') throw new Error('Invalid PDF');
    return bytes;
  }

  async function resolve(onPdf) {
    if (!SITE.features.resumeSync) return null;
    let bytes;
    if (SITE.resumeGitHub) {
      try {
        bytes = await fetchPdf(githubRaw(SITE.resumeGitHub));
      } catch (err) {
        console.warn('Using the bundled résumé.', err.message);
      }
    }
    if (!bytes && location.protocol === 'file:') return null;
    try {
      bytes ??= await fetchPdf(SITE.resume);
      // Create the download before PDF.js transfers the buffer to its worker.
      onPdf?.(new Blob([bytes], { type: 'application/pdf' }));
      const parsed = await load(bytes);
      if (parsed.meta.problems.length) throw new Error(parsed.meta.problems.join(', '));
      return merge(parsed, window.FALLBACK, window.EXTRAS);
    } catch (err) {
      console.warn('Using the portfolio snapshot.', err.message);
      return null;
    }
  }

  return { resolve, githubRaw, load, parseLines, validate, merge, _internal: { joinWrap, looksTruncated } };
})();
