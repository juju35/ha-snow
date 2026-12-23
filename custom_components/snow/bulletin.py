"""The avalanche bulletin of Météo-France (BRA): its XML, turned into what the sensors and the card show.

A risk is never guessed: what the bulletin does not say is None.
"""

from __future__ import annotations

import re
from datetime import datetime, timedelta
from typing import Any
from xml.etree import ElementTree as ET
from zoneinfo import ZoneInfo

# The hours of the bulletin have no time zone: they are those of France.
PARIS = ZoneInfo("Europe/Paris")
# When a bulletin does not say until when it holds.
VALIDITY = timedelta(hours=26)
SLOPES = ("N", "NE", "E", "SE", "S", "SW", "W", "NW")


def _number(element: ET.Element | None, name: str) -> int | None:
    """The first whole number of an attribute."""
    found = re.search(r"\d+", element.get(name) or "") if element is not None else None
    return int(found[0]) if found else None


def _risk(element: ET.Element | None, name: str) -> int | None:
    value = _number(element, name)
    return value if value and value <= 5 else None


def _text(root: ET.Element, path: str) -> str:
    """The text of an element, its blank lines kept."""
    lines = [" ".join(line.split()) for line in (root.findtext(path) or "").splitlines()]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()


def _moment(text: str | None) -> str | None:
    try:
        when = datetime.fromisoformat(text or "")
    except ValueError:
        return None
    return (when if when.tzinfo else when.replace(tzinfo=PARIS)).isoformat()


type _Zone = tuple[int | None, int | None]  # the risk, and what it becomes during the day


def _zones(element: ET.Element | None) -> tuple[_Zone, _Zone, int | None]:
    """The risk below the limit, above it, and the limit; a single risk is the first one."""
    first, second = ((_risk(element, f"RISQUE{n}"), _risk(element, f"EVOLURISQUE{n}")) for n in (1, 2))
    altitude = _number(element, "ALTITUDE")
    if element is None or not any(second):
        return first, (None, None), None
    if altitude is None:
        altitude = _number(element, "LOC2") or _number(element, "LOC1")
    # The two zones are said by their place, « <2200 » and « >2200 », in any order.
    if ">" in (element.get("LOC1") or "") or "<" in (element.get("LOC2") or ""):
        first, second = second, first
    return first, second, altitude


def _wind(root: ET.Element) -> dict[str, Any] | None:
    """The strongest wind forecast, at the higher of both altitudes."""
    weather = root.find("METEO")
    if weather is None or not (altitude := _number(weather, "ALTITUDEVENT2")):
        return None
    found = [(speed, row.get("DD2") or "") for row in weather.findall("ECHEANCE") if (speed := _number(row, "FF2"))]
    if not found:
        return None
    speed, direction = max(found, key=lambda item: item[0])
    # West is « O » in French.
    return {"speed": speed, "direction": direction.upper().replace("O", "W"), "altitude": altitude}


def parse(xml: str | bytes) -> dict[str, Any]:
    """The bulletin; `season` is False when there is only a message. Raises ValueError for anything else."""
    try:
        root = ET.fromstring(xml)
    except ET.ParseError as err:
        raise ValueError("not an XML bulletin") from err
    if root.tag.lower() == "message":
        return {"season": False, "current": False, "message": " ".join((root.text or "").split())}
    risk = root.find("CARTOUCHERISQUE/RISQUE")
    if risk is None:
        raise ValueError("no risk in the bulletin")
    (low, low_later), (high, high_later), altitude = _zones(risk)
    known = max(value or 0 for value in (low, low_later, high, high_later))
    highest = max(_risk(risk, "RISQUEMAXI") or 0, known) or None
    if highest and highest > known:
        # The bulletin gives a higher risk without its place: it holds for the whole massif, rather than being hidden.
        low, low_later, high, high_later, altitude = highest, None, None, None, None
    slopes, snow, fresh = root.find("CARTOUCHERISQUE/PENTE"), root.find("ENNEIGEMENT"), root.find("NEIGEFRAICHE")
    return {
        "season": True,
        "current": True,
        "message": "",
        "issued": _moment(root.get("DATEBULLETIN")),
        "valid_until": _moment(root.get("DATEVALIDITE")),
        "risk": highest,
        "low": low,
        "low_later": low_later,
        "high": high,
        "high_later": high_later,
        "altitude": altitude,
        "comment": " ".join((risk.get("COMMENTAIRE") or "").split()),
        "slopes": [] if slopes is None else [code for code in SLOPES if (slopes.get(code) or "").lower() == "true"],
        "skiers": _text(root, "CARTOUCHERISQUE/ACCIDENTEL"),
        "natural": _text(root, "CARTOUCHERISQUE/NATUREL"),
        "next": {
            "risk": _risk(risk, "RISQUEMAXIJ2"),
            "date": (risk.get("DATE_RISQUE_J2") or "")[:10] or None,
            "text": _text(root, "CARTOUCHERISQUE/RisqueJ2"),
            "comment": _text(root, "CARTOUCHERISQUE/CommentaireRisqueJ2"),
        },
        "headline": _text(root, "STABILITE/TITRE"),
        "stability": _text(root, "STABILITE/TEXTESANSTITRE") or _text(root, "STABILITE/TEXTE"),
        "quality": _text(root, "QUALITE/TEXTE"),
        "snow": {
            "north": _number(snow, "LimiteNord"),
            "south": _number(snow, "LimiteSud"),
            "levels": [
                [level, _number(row, "N"), _number(row, "S")]
                for row in (snow.findall("NIVEAU") if snow is not None else [])
                if (level := _number(row, "ALTI"))
            ],
        },
        "fresh": {
            "altitude": _number(fresh, "ALTITUDESS"),
            "days": [
                {"date": when[:10], "min": _number(row, "SS24Min"), "max": _number(row, "SS24Max")}
                for row in (fresh.findall("NEIGE24H") if fresh is not None else [])
                if (when := row.get("DATE"))
            ],
        },
        "wind": _wind(root),
    }


def expired(data: dict[str, Any], now: datetime) -> bool:
    """Whether a bulletin is over: an old risk is not a risk."""
    if limit := data.get("valid_until"):
        return datetime.fromisoformat(limit) < now
    issued = data.get("issued")
    return bool(issued) and datetime.fromisoformat(issued) + VALIDITY < now


def last_fall(data: dict[str, Any]) -> dict[str, Any] | None:
    """The fresh snow of the last day that is not a forecast."""
    issued = (data.get("issued") or "")[:10]
    days = [day for day in data["fresh"]["days"] if day["date"] <= issued] if data["current"] else []
    return days[-1] if days else None
