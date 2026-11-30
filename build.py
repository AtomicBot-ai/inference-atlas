"""Assemble the static Atlas from its checked-in JSON and web assets."""

import argparse
from datetime import date
from html import escape
import json
from pathlib import Path
import re
import shutil
from string import Template
from urllib.parse import quote, urlsplit
from classification import validate_classification
from comparison import comparison_data
from architecture import diagram_html, validate_architecture
from evolution import evolution_records
from graph import derive_graph
from lecture import build_figures, validate_lecture, validate_demos
from learning import decision_anchors, resolve_evidence, validate_learning, project_learning_links

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "dist"
CONTENT = ROOT / "content"
MARKED_TERM = re.compile(r"\[\[([^\]]+)\]\]")


def read_json(filename):
    return json.loads((CONTENT / filename).read_text(encoding="utf-8"))


def build(standalone=False, report_base_url=None):
    catalog = read_json("data.json")
    catalog["classification_schema"] = read_json("classification.json")
    validate_classification(catalog["classification_schema"], catalog["projects"])
    signals = read_json("signals.json")
    findings = read_json("findings.json")
    timeline = read_json("timeline.json")
    glossary = read_json("glossary.json")
    dossiers = read_json("dossiers.json")
    learning = read_json("learning.json")
    lecture = read_json("lecture.json")
    demos = read_json("demos.json")
    validate_demos(demos, lecture, learning, catalog)
    validate_lecture(lecture, learning, catalog)
    validate_learning(learning, catalog, dossiers)

    for mechanism in learning["mechanisms"]:
        for edge in mechanism["implementations"]:
            decision = resolve_evidence(edge, dossiers[edge["project_id"]])
            edge["decision_title"] = decision["title"]
            if "scope" in decision:
                edge.setdefault("scope", decision["scope"])
            edge.setdefault("locator", f'projects/{edge["project_id"]}.html#{decision_anchors(decision)[0]}')

    date.fromisoformat(catalog["snapshot"])
    date.fromisoformat(signals["as_of"])
    project_ids = {project["id"] for project in catalog["projects"]}
    if len(project_ids) != len(catalog["projects"]):
        raise ValueError("Duplicate project IDs in data.json")
    for project in catalog["projects"]:
        if project["category"] not in catalog["categories"]:
            raise ValueError(f"Unknown category for {project['id']}: {project['category']}")
    for report in catalog["source_reports"]:
        if not (ROOT / report["url"]).is_file():
            raise ValueError(f"Missing research report: {report['url']}")
    editorial_records = findings + timeline["entries"]
    for record in editorial_records:
        for lang, translation in record.items():
            if len(lang) == 2 and isinstance(translation, list):
                for term in MARKED_TERM.findall(translation[1]):
                    if term not in glossary:
                        raise ValueError(f"Unknown glossary term {term!r} in {record['id']} ({lang})")

    if report_base_url:
        def hosted_report(path):
            return f"{report_base_url.rstrip('/')}/{quote(path)}"

        for report in catalog["source_reports"]:
            report["url"] = hosted_report(report["url"])
        for record in editorial_records:
            record["refs"] = [
                [label, hosted_report(url) if url.startswith("research/") else url]
                for label, url in record["refs"]
            ]

    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    shutil.copytree(ROOT / "web", OUTPUT)
    build_figures(lecture, CONTENT, OUTPUT)
    (OUTPUT / "history.html").unlink(missing_ok=True)
    if not report_base_url:
        shutil.copytree(ROOT / "research", OUTPUT / "research")
    architecture = read_json("architecture.json")
    validate_architecture(architecture, dossiers)
    build_dossiers(catalog, dossiers, learning, architecture, signals)
    (OUTPUT / "data.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    shutil.copyfile(CONTENT / "signals.json", OUTPUT / "signals.json")
    shutil.copyfile(CONTENT / "live-signals.json", OUTPUT / "live-signals.json")
    evolution = evolution_records(read_json("evolution.json"), timeline, learning, dossiers)
    (OUTPUT / "evolution-data.js").write_text("window.ATLAS_EVOLUTION = " + json.dumps(evolution) + ";\n", encoding="utf-8")
    comparison = comparison_data(read_json("comparison.json"), learning, dossiers, architecture)
    (OUTPUT / "comparison-data.js").write_text("window.ATLAS_COMPARISON = " + json.dumps(comparison) + ";\n", encoding="utf-8")
    graph = derive_graph(catalog, learning)
    (OUTPUT / "graph-data.js").write_text("window.ATLAS_GRAPH = " + json.dumps(graph) + ";\n", encoding="utf-8")
    (OUTPUT / "graph.json").write_text(json.dumps(graph, ensure_ascii=False), encoding="utf-8")
    relationships = read_json("relationships.json")
    from relationships import validate_relationships
    validate_relationships(relationships, catalog)
    (OUTPUT / "relationships-data.js").write_text(
        "window.ATLAS_RELATIONSHIPS = " + json.dumps(relationships) + ";\n", encoding="utf-8")
    lecture_story = read_json("lecture-story.json")
    from site_navigation import validate_story, apply_site_navigation
    validate_story(lecture_story, lecture)
    values = {
        "ATLAS_LECTURE_STORY": lecture_story,
        "ATLAS_DATA": catalog,
        "ATLAS_SIGNALS": signals,
        "ATLAS_LEARNING": learning,
        "ATLAS_LECTURE": lecture,
        "ATLAS_DEMOS": demos,
        "ATLAS_EDITORIAL": {"findings": findings, "timeline": timeline, "glossary": glossary},
    }
    script = "\n".join(f"window.{name} = {json.dumps(value)};" for name, value in values.items())
    (OUTPUT / "content.js").write_text(script + "\n", encoding="utf-8")
    apply_site_navigation(OUTPUT)
    if standalone:
        build_standalone("index.html", "inference-atlas.html")
    print(f"Built Inference Atlas at {OUTPUT}")


def bilingual(text, translation):
    if not translation:
        return escape(text)
    return (f'<span data-en="{escape(text)}" data-ru="{escape(translation)}">'
            f'{escape(text)}</span>')


def project_source_link(project, signals):
    url = project.get("repository_url", project["url"])
    parsed = urlsplit(url)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError(f"Invalid project URL: {url}")
    if parsed.hostname != "github.com":
        return f'<a href="{escape(url)}" data-en="Project source ↗" data-ru="Первоисточник ↗">Project source ↗</a>'
    repo = parsed.path.strip("/")
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", repo):
        raise ValueError(f"Invalid repository URL: {url}")
    metric = signals["by_project"].get(project["id"], {})
    stars = metric.get("stars")
    measured = metric.get("stars_as_of", signals["as_of"])
    known = type(stars) is int and stars >= 0
    count = f"★ {stars:,}".replace(",", "\u202f") if known else ""
    return (f'<a href="{escape(url)}">GitHub · {escape(repo)} ↗</a> '
            f'<a id="repository-stars" href="{escape(url)}/stargazers" '
            f'data-observed="{escape(measured) if known else ""}" title="{escape(measured[:10]) if known else ""}"'
            f'{"" if known else " hidden"}>{count}</a>')


def build_dossiers(catalog, dossiers, learning, architecture, signals):
    template = Template((ROOT / "templates/project.html").read_text(encoding="utf-8"))
    directory = OUTPUT / "projects"
    directory.mkdir()
    for project in catalog["projects"]:
        project_id = project["id"]
        dossier = dossiers.get(project_id)
        if dossier is None:
            continue
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", project_id):
            raise ValueError(f"Invalid dossier ID: {project_id}")
        values = {field: escape(dossier[field].strip()) for field in ("summary", "fit")}
        if not all(values.values()) or not dossier["sources"] or not dossier["decisions"]:
            raise ValueError(f"Incomplete dossier: {project_id}")

        decisions = []
        anchors = set()
        for decision in dossier["decisions"]:
            title, body = (escape(decision[field].strip()) for field in ("title", "body"))
            if not title or not body:
                raise ValueError(f"Incomplete engineering decision: {project_id}")
            anchor, legacy = decision_anchors(decision)
            alias = f'<span id="{legacy}"></span>' if legacy != anchor else ""
            if anchor in anchors:
                raise ValueError(f"Duplicate decision anchor in {project_id}: {anchor}")
            anchors.add(anchor)
            title = bilingual(decision["title"], decision.get("title_ru"))
            body = bilingual(decision["body"], decision.get("body_ru"))
            citations = " ".join(
                f'<a href="{escape(url)}">{escape(url.split("/")[-1])} ↗</a>'
                for url in decision.get("source_urls", []) if url in {src for _, src in dossier["sources"]}
            )
            decisions.append(f'{alias}<div class="project-decision" id="{anchor}"><h3>{title}</h3><p>{body}</p>{citations}</div>')

        links = []
        for label, url in dossier["sources"]:
            source = urlsplit(url)
            if source.scheme != "https" or not source.hostname or source.username or source.password:
                raise ValueError(f"Invalid source URL in {project_id}: {url}")
            links.append(f'<li><a href="{escape(url)}" rel="noreferrer">{escape(label)} ↗</a></li>')

        source_labels = {url: label for label, url in dossier["sources"]}
        facet_rows = []
        for axis, dimension in catalog["classification_schema"].items():
            labels = dimension["values"]
            value = project["facets"][axis]
            items = value if dimension["multiple"] else [value]
            title = bilingual(dimension["title"]["en"], dimension["title"]["ru"])
            translated = bilingual(*(", ".join(labels[key][lang] for key in items) for lang in ("en", "ru")))
            if axis == "architecture":
                for url in project.get("architecture_sources", []):
                    if url not in source_labels:
                        raise ValueError(f"Unlisted architecture source: {project_id}")
                    translated += f' · <a href="{escape(url)}">{escape(source_labels[url])} ↗</a>'
            facet_rows.append(f"<dt>{title}</dt><dd>{translated}</dd>")
        evidence = project.get("maturity_evidence", {})
        references = dossier.get("source_review", {}).get("summary_sources", [])[:2]
        note = ""
        if evidence:
            url = evidence["url"]
            if url not in source_labels:
                raise ValueError(f"Maturity source missing from bibliography: {project_id}")
            note = f'<a href="{escape(url)}">{bilingual(evidence["en"], evidence["ru"])} ↗</a>'
        values.update(
            facet_rows="".join(facet_rows),
            maturity_note=note,
            classification_sources=" · ".join(f'<a href="{escape(url)}">{escape(source_labels[url])} ↗</a>'
                                              for url in references if url in source_labels),
            summary_html=bilingual(dossier["summary"], dossier.get("summary_ru")),
            fit_html=bilingual(dossier["fit"], dossier.get("fit_ru")),
            language_note=("" if dossier.get("summary_ru") else
                           '<p data-en="Dossier text in English" data-ru="Текст досье на английском">Dossier text in English</p>'),
            project_id=project_id,
            project_source=project_source_link(project, signals),
            diagram=diagram_html(architecture.get(project_id), project['category']),
            name=escape(project["name"]),
            category=escape(catalog["categories"][project["category"]]["subtitle"]),
            platforms="".join(f"<li>{escape(platform)}</li>" for platform in project["platforms"]),
            sources="".join(links),
            decisions="".join(decisions),
            learning_links=project_learning_links(project_id, learning),
        )
        (directory / f"{project_id}.html").write_text(template.substitute(values), encoding="utf-8")
        project["dossier_url"] = f"projects/{project_id}.html"


def build_standalone(source_page, output_page):
    page = (OUTPUT / source_page).read_text(encoding="utf-8")
    def inline_style(match):
        css = (OUTPUT / match[1]).read_text(encoding="utf-8")
        return f"<style>\n{css}\n</style>"
    page = re.sub(r'<link rel="stylesheet" href="([^"]+\.css)">', inline_style, page)
    scripts = []

    def inline_script(match):
        source = (OUTPUT / match[1]).read_text(encoding="utf-8")
        scripts.append("<script>\n" + re.sub(r"</script", r"<\\/script", source, flags=re.I) + "\n</script>")
        return ""

    page = re.sub(r'<script src="([^"]+\.js)" defer></script>', inline_script, page)
    page = re.sub(r'^<link [^\n]*https://fonts\.google(?:apis|static)\.com[^\n]*>\n', "", page, flags=re.M)
    page = page.replace("</body>", "\n".join(scripts) + "\n</body>")
    (OUTPUT / output_page).write_text(page, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--standalone", action="store_true", help="also create the standalone atlas HTML")
    parser.add_argument("--report-base-url", help="link to reports at this URL instead of copying them")
    args = parser.parse_args()
    build(args.standalone, args.report_base_url)
