# Inference Atlas

A static research explorer for local and self-hosted AI inference. It includes a 3D map, a filterable project directory, attributed benchmarks, historical findings and an interactive glossary. English is the default for a new visitor. The language switcher remembers the last explicit choice.

## Preview

Requires Python 3.10+ and a browser. No packages are required.

```sh
python3 build.py
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [localhost:8080](http://localhost:8080/). After editing JSON, rerun the build and refresh the page. The generated `dist/index.html` also opens directly from disk with its sibling files.

For a shareable preview with the styles, data and scripts embedded, run `python3 build.py --standalone` and open `dist/inference-atlas.html`. Keep the generated `research/` folder next to it to open the full reports.

## Update content

- [content/data.json](content/data.json) contains the categories, project list, benchmarks and source reports. Keep each project ID stable. Benchmarks refer to these IDs. A benchmark can provide translated `context`, `hardware` and `baseline` fields in a block named for the locale.
- [content/signals.json](content/signals.json) contains dated GitHub metrics and community links, keyed by project ID. Update `as_of`, the sample window and the sources with each snapshot. Keep missing observations absent or `null`. The radar collector in the parent workspace has a different export schema.
- [content/timeline.json](content/timeline.json) and [content/findings.json](content/findings.json) contain sourced research. Use an `[heading, paragraph]` pair for each locale and add `refs` as `[label, URL]` pairs. Timeline order follows the file. New entries should have English text, which is the fallback for missing translations.
- [content/glossary.json](content/glossary.json) has definitions by language and optional spelling and phrase aliases. Common spellings are recognized in the prose, project details, directory and benchmarks. Write `[[canonical term]]` in a timeline entry or finding to mark it explicitly. Terms open a definition on hover or keyboard focus and a dialog on click or tap.
- [research/](research/) holds the three underlying reports. The build includes this directory in the deployable site so source links work offline too.

The site shows the date of the catalog and the date of the metrics separately. GitHub stars, growth and activity are point-in-time measurements with partial coverage. Benchmarks retain the tested workload and source.

## Publish from the repository

Connect this Git repository to your GitHub repository, then select **Settings → Pages → Build and deployment → Source → GitHub Actions**. The [Pages workflow](.github/workflows/pages.yml) builds and publishes the site on each push to `main`. It can also run manually from Actions. GitHub Pages visibility follows the receiving repository’s Pages settings.

For other static hosts, run `python3 build.py` and serve `dist/`. Commit the JSON, reports and site source. The build output is generated.
