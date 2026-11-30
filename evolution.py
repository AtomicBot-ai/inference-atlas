"""Resolve editorial timeline references after Pages report URLs are rewritten."""
from datetime import date
import re
from learning import SLUG


def evolution_records(events, timeline, learning, dossiers):
    periods = {row["id"]:row for row in timeline["entries"]}
    mids = {row["id"] for row in learning["mechanisms"]}
    seen = set()
    for event in events:
        key = event["id"]
        if not SLUG.fullmatch(key) or key in seen or set(event["mechanisms"]) - mids or set(event["projects"]) - dossiers.keys():
            raise ValueError(f"Invalid evolution record: {key}")
        seen.add(key)
        precision, stamp = event["precision"], event["date"]
        if precision == "month":
            if not re.fullmatch(r"\d{4}-\d{2}",stamp):
                raise ValueError(f"Invalid month: {key}")
            date.fromisoformat(stamp+"-01")
        elif precision == "year" and isinstance(stamp,str) and re.fullmatch(r"\d{4}",stamp):
            pass
        elif precision == "range" and isinstance(stamp,str) and re.fullmatch(r"\d{4}–\d{4}",stamp) and stamp[:4] <= stamp[-4:]:
            pass
        elif precision == "day":
            date.fromisoformat(stamp)
        elif precision != "unknown" or stamp is not None:
            raise ValueError(f"Invalid event precision: {key}")
        if "timeline_id" in event:
            row = periods[event["timeline_id"]]
            if row["period"] != stamp:
                raise ValueError(f"Timeline period mismatch: {key}")
            event["title"] = {lang:row[lang][0] for lang in ("en","ru")}
            event["refs"] = row["refs"]
        else:
            refs = [ref for pid in event["projects"] for ref in dossiers[pid]["sources"] if ref[1] == event["source"]]
            if not refs: raise ValueError(f"Unlisted source: {key}")
            event["refs"] = refs[:1]
            if "decision_id" in event and event["decision_id"] not in {d.get("id") for d in dossiers[event["projects"][0]]["decisions"]}:
                raise ValueError(f"Missing event decision: {key}")
    return sorted(events, key=lambda e: ((e["date"] or "9999").replace("–","~"),e["id"]))
