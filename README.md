# Pratyush Singh Rathore — Portfolio

A scroll-driven portfolio with six chapters, syntax-highlighted Python and TypeScript, floating code braces, a Git branch, a trophy and an animated insertion sort. The loose sheets animate in perspective while Three.js renders a processor, interlocking rings, a repository graph, gears and a paper plane. Drag a model to rotate it or use the chapter arrows to navigate. The site follows the device’s reduced motion preference, including changes made while the page is open.

[Live portfolio](https://pratyush-portfolio-murex.vercel.app/) · [GitHub](https://github.com/prayushsinghrathore) · [LinkedIn](https://www.linkedin.com/in/pratyush-singh-rathore-543237374)

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory and visit [localhost](http://127.0.0.1:8000/). There is no build step. Use an HTTP server for the module scripts and PDF extraction. The 3D scene uses a local copy of Three.js r185, distributed under the [MIT license](assets/vendor/three/LICENSE).

## Update the résumé

- **Current source.** The notebook fetches [resume.pdf](https://github.com/prayushsinghrathore/pratyush-portfolio/blob/main/resume.pdf) from the portfolio repository’s main branch. Replace that file under the same name whenever the résumé changes. After the initial site deployment, subsequent visits check GitHub directly. GitHub’s CDN may take time to reflect a new commit.
- **Another repository.** To follow a different PDF, change `SITE.resumeGitHub` in [data.js](assets/js/data.js) to its public GitHub file URL containing `/blob/main/` or the corresponding raw branch URL. Deploy the changed setting once. Avoid commit-specific links and never put a token in this site. Set the field to an empty string to use the bundled PDF only.
- If the remote file is unavailable or lacks a PDF header, the site tries the bundled PDF. If extraction fails, the download still uses the fetched PDF and the pages keep their saved content. Update the fallback snapshot in [data.js](assets/js/data.js) when changing templates or contact details.

The parser in [resume.js](assets/js/resume.js) expects a text-based PDF matching the MNNIT résumé template. It reads education, internships, projects, technical skills, achievements and supported contact links. The introduction and soft-skill examples are edited in [index.html](index.html). Review these separately when updating the résumé.

## English audio tour

Select **Listen** in the header to begin at the current chapter. The player follows the page, shows captions and provides previous, pause, resume, next and end controls. Chapter navigation changes the narration. Escape or focusing a contact field ends the tour. Hiding the tab pauses it.

The current 33 captions have bundled male English narration (Kokoro, am_michael) in `assets/audio/`. Audio loads on demand after a visitor selects Listen. The player uses `clipKey(words)` to match captions to MP3 files. For new text or unavailable clips, the player selects a known male English system voice and otherwise offers navigable captions. To add a recording, use the caption key as its filename and add the key to `recorded` in `assets/js/tour.js`. The site never reads form values into the tour. The narration uses the current skills, soft skills, project list and internship entries. Edit the introduction, project scripts and other personal examples in `assets/js/tour.js` when the profile changes.

## Projects and contact

The cover shows the original photo first. The 3D avatar button flips the print to a stylized portrait. Both files are local.

The project list combines the résumé with curated work and public, non-archived GitHub repositories. If the public API is unavailable or rate limited, the saved links remain usable. The longer descriptions live in the project entries in `assets/js/data.js` and stay attached when the résumé refreshes. Contact includes email, telephone, LinkedIn, GitHub and the original Web3Forms integration.

Deploy `index.html`, `resume.pdf`, `assets/css/notebook.css`, `assets/img/pratyush-portrait.webp`, `assets/img/pratyush-avatar.jpg`, `assets/js/{data,resume,portfolio,tour,kinetic,objects}.js` `assets/audio/` and `assets/vendor/three/`. The legacy backup and unused design files are not required.
