"""Validate the lecture routes against the published guide and catalog."""
from learning import SLUG


def validate_lecture(scenes, learning, catalog):
    mechanisms = {row["id"] for row in learning["mechanisms"]}
    bottlenecks = {row["id"] for row in learning["bottlenecks"]}
    projects = {row["id"] for row in catalog["projects"]}
    ids = [scene["id"] for scene in scenes]
    if len(set(ids)) != len(ids) or any(not SLUG.fullmatch(i) for i in ids):
        raise ValueError("Duplicate or invalid lecture scene")
    for scene in scenes:
        for key in ("title", "objective", "speaker_notes", "visual"):
            if any(not scene[key].get(lang, "").strip() for lang in ("en", "ru")):
                raise ValueError(f"Missing translation in {scene['id']}: {key}")
        if not scene["mechanisms"] or set(scene["mechanisms"]) - mechanisms or scene["bottleneck"] not in bottlenecks or scene["project"] not in projects:
            raise ValueError(f"Invalid lecture reference in {scene['id']}")
        if any(type(scene["minutes"][route]) is not int or scene["minutes"][route] < minimum for route, minimum in (("full", 0 if scene["minutes"].get("alternative") else 1), ("short", 0))):
            raise ValueError(f"Invalid duration in {scene['id']}")
        if "alternative" in scene["minutes"]:
            if type(scene["minutes"]["alternative"]) is not int or scene["minutes"]["alternative"] < 1:
                raise ValueError(f"Invalid module duration in {scene['id']}")
            if len(scene.get("diagram", [])) < 2 or any(
                    not step.get(lang, "").strip() for step in scene["diagram"] for lang in ("en", "ru")):
                raise ValueError(f"Missing module diagram in {scene['id']}")
    for route, total in (("full", 60), ("short", 20)):
        if sum(scene["minutes"][route] for scene in scenes) != total:
            raise ValueError(f"Invalid {route} route duration")


def validate_demos(demos, scenes, learning, catalog):
    ids = [d["id"] for d in demos]
    projects = {p["id"] for p in catalog["projects"]}
    mechanisms = {m["id"] for m in learning["mechanisms"]}
    if len(set(ids)) != len(ids) or set(ids) - {s["id"] for s in scenes}:
        raise ValueError("Invalid demo scene references")
    for demo in demos:
        if not demo["steps"] or set(demo["projects"]) - projects or set(demo["mechanisms"]) - mechanisms:
            raise ValueError(f"Invalid demo: {demo['id']}")
        fields = [demo["title"], demo["limit"]]
        fields.extend(value for step in demo["steps"] for value in (step["visual"], step["caption"]))
        if any(not value.get(lang, "").strip() for value in fields for lang in ("en", "ru")):
            raise ValueError(f"Incomplete demo translation: {demo['id']}")
