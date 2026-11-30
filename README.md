# Inference Atlas

A static research explorer for local and self-hosted AI inference. It includes a 3D map, a project directory, research findings and an interactive glossary. English is the default for a new visitor. The language switcher remembers the last explicit choice.

## Preview

Requires Python 3.10+ and a browser. No packages are required.

```sh
python3 build.py
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost:8080](http://localhost:8080/). After editing JSON, rerun the build and refresh the page. The generated `dist/index.html` also opens directly from disk with its sibling files.

For a shareable preview with the styles, data and scripts embedded, run `python3 build.py --standalone`. Keep `dist/inference-atlas.html` and `dist/lecture.html` together so the pages can link to each other. Keep the generated `research/` folder alongside them to open the full reports. Keep the full `dist/` directory for the separate project pages and their shared assets.

## Lecture and engineering guide

Open [Lecture](dist/lecture.html#full/latency) for the 60-minute route or [the 20-minute route](dist/lecture.html#short/latency). Arrow keys change scenes and Home/End jump within a route. Open speaker notes for the exercise. The hash preserves the scene when returning from a dossier. In [Learn](dist/learn.html#demos), select a model and step through its state. The same controls work in the corresponding lecture scenes.

[Graph](dist/graph.html#bottleneck-capacity), [Evolution](dist/evolution.html) and [Compare](dist/compare.html) use checked-in editorial evidence. For offline sharing, keep the entire generated dist directory together. Shared comparison URLs encode the project IDs, view and scenario. Evidence conventions are in [the schema](docs/evidence-schema.md).

## Update content

- [content/data.json](content/data.json) contains the categories, project list and source reports. Keep each project ID stable.
- [content/dossiers.json](content/dossiers.json) contains the English editorial dossiers keyed by catalog project ID. Each dossier has a summary, one or more engineering decisions, a note about where the project fits, and primary sources. The build generates a shareable page under `projects/<id>.html` and links it from the map and directory. Radar discoveries receive a dossier when they are reviewed and added to the curated catalog.
- [content/signals.json](content/signals.json) contains dated GitHub metrics and community links, keyed by project ID. Update `as_of`, the sample window and the sources with each snapshot. Keep missing observations absent or `null`. The radar collector in the parent workspace has a different export schema.
- [content/timeline.json](content/timeline.json) and [content/findings.json](content/findings.json) contain sourced research. Use an `[heading, paragraph]` pair for each locale and add `refs` as `[label, URL]` pairs. Timeline order follows the file. New entries should have English text, which is the fallback for missing translations.
- [content/glossary.json](content/glossary.json) has definitions by language and optional spelling and phrase aliases. Common spellings are recognized in the prose, project details and the directory. Write `[[canonical term]]` in a timeline entry or finding to mark it explicitly. Terms open a definition on hover or keyboard focus and a dialog on click or tap.
- [research/](research/) holds the three underlying reports. Local builds include these reports for offline reading. GitHub Pages links to the reports in the private repository at the deployed commit.

The site shows the date of the catalog and the date of the metrics separately. GitHub stars, growth and activity are point-in-time measurements with partial coverage.

## Live signals

When served over HTTP, Atlas optionally loads a same-origin `live-signals.json`. Radar publishes it after collecting data. The file updates attributed GitHub metrics and threads, displays source freshness, and surfaces newly discovered repositories in a review list. Discussion entries can include a short reading note and a source URL linked by the original post. The embedded signals snapshot supports offline browsing and stays available if the live file cannot be loaded.

On a VPS, serve the live JSON from persistent state alongside the static site. A code rebuild can replace `dist/` independently of the live file. The Radar deployment guide includes systemd units and the Caddy route for the JSON.

## Publish from the repository

Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The [Pages workflow](.github/workflows/pages.yml) builds and publishes the site on each push to `main`. It can also run manually from Actions. The Pages build serves the Atlas HTML and data. Readers need access to the private GitHub repository to open the full reports.

For other static hosts, run `python3 build.py` and serve `dist/`. Commit the JSON, reports and site source. The build output is generated.

## Learning layer (Lecture Edition)

Build with `python3 build.py` and open `dist/learn.html`. The new learning layer uses `content/learning.json`, a bilingual evidence-linked dataset. Check the learning data with `python3 -m unittest discover -s tests -p test_learning.py`. Unknown in the comparison matrix means no linked evidence, not absent support. See [Codex handoff](docs/lecture-content-handoff.md). The standalone Atlas links to a sibling learning page, so distribute the full dist directory for this feature.

## R11 navigation and research
The generated site shares five navigation destinations: Projects, Engine families, Technologies, Compare and Lecture. History and Findings are no longer public sections; their source data remain in Git. Step-by-step demonstrations live in `lecture.html` only. `learn.html` is the mechanism reference. `study.html` is an illustrated reading chapter. Dossiers include a searchable project selector with persistent category, platform and mechanism filters. See [content research brief](docs/project-research-brief.md) for editorial work.
