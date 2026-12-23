"""Reading of a bulletin: a risk is never guessed."""

from __future__ import annotations

from datetime import UTC, datetime

import pytest

from custom_components.snow.bulletin import expired, last_fall, parse

from .conftest import MESSAGE, bulletin


def test_whole_bulletin() -> None:
    data = parse(bulletin())
    assert (data["risk"], data["low"], data["high"], data["altitude"]) == (3, 2, 3, 2200)
    assert data["issued"] == "2026-12-22T16:00:00+01:00"
    assert data["comment"] == "Marqué en altitude."
    assert data["slopes"] == ["N", "NE", "E"]
    assert data["next"] == {"risk": 2, "date": "2026-12-24", "text": "En baisse", "comment": ""}
    assert data["stability"] == "Premier point.\n\nSecond point."
    assert data["snow"] == {"north": 1300, "south": 1700, "levels": [[1500, 35, 10], [2000, 92, None]]}
    assert data["wind"] == {"speed": 85, "direction": "NW", "altitude": 3000}
    # The 40 cm of the 23rd are a forecast.
    assert last_fall(data) == {"date": "2026-12-22", "min": 15, "max": 20}


@pytest.mark.parametrize(
    ("risk", "top", "zones"),
    [
        ('RISQUE1="1" LOC1="" ALTITUDE="" RISQUE2="" LOC2=""', "1", (1, None, None)),
        ('RISQUE1="4" LOC1="&gt;2200" ALTITUDE="2200" RISQUE2="2" LOC2="&lt;2200"', "4", (2, 4, 2200)),
        ('RISQUE1="2" LOC1="&lt;1800" ALTITUDE="" RISQUE2="3" LOC2="&gt;1800"', "3", (2, 3, 1800)),
        ('RISQUE1="" RISQUE2=""', "", (None, None, None)),
        ('RISQUE1="9" RISQUE2="x"', "", (None, None, None)),
        # A higher risk without its place holds for the whole massif.
        ('RISQUE1="2" RISQUE2=""', "3", (3, None, None)),
        ('RISQUE1="1" ALTITUDE="2200" RISQUE2="2"', "4", (4, None, None)),
    ],
)
def test_zones(risk: str, top: str, zones: tuple) -> None:
    data = parse(bulletin(risk, top))
    assert (data["low"], data["high"], data["altitude"]) == zones


def test_a_risk_that_rises_during_the_day() -> None:
    data = parse(bulletin('RISQUE1="2" EVOLURISQUE1="3" LOC1="" ALTITUDE="" RISQUE2="" LOC2=""'))
    assert (data["risk"], data["low"], data["low_later"], data["high"]) == (3, 2, 3, None)
    both = 'RISQUE1="1" EVOLURISQUE1="3" LOC1="&lt;2200" ALTITUDE="2200" RISQUE2="2" EVOLURISQUE2="" LOC2="&gt;2200"'
    data = parse(bulletin(both, ""))
    assert (data["risk"], data["low"], data["low_later"], data["high"], data["high_later"]) == (3, 1, 3, 2, None)


def test_expired() -> None:
    data = parse(bulletin())
    assert not expired(data, datetime(2026, 12, 23, 17, 0, tzinfo=UTC))
    assert expired(data, datetime(2026, 12, 23, 17, 1, tzinfo=UTC))
    data["valid_until"] = None
    assert not expired(data, datetime(2026, 12, 23, 17, 0, tzinfo=UTC))
    assert expired(data, datetime(2026, 12, 24, 17, 0, tzinfo=UTC))
    data["issued"] = None
    assert not expired(data, datetime(2027, 1, 1, tzinfo=UTC))


def test_no_highest_risk_given() -> None:
    assert parse(bulletin(top=""))["risk"] == 3
    assert parse(bulletin('RISQUE1=""', top=""))["risk"] is None


def test_only_the_risk() -> None:
    data = parse(bulletin(rest=""))
    assert data["risk"] == 3
    assert data["snow"] == {"north": None, "south": None, "levels": []}
    assert (data["fresh"]["days"], data["wind"], data["headline"], last_fall(data)) == ([], None, "", None)


def test_out_of_season() -> None:
    assert parse(MESSAGE) == {
        "season": False,
        "current": False,
        "message": "La saison est terminée, rendez-vous début novembre.",
    }


@pytest.mark.parametrize("text", ["", "<html><p>", "<html/>", "<BULLETINS_NEIGE_AVALANCHE/>"])
def test_not_a_bulletin(text: str) -> None:
    with pytest.raises(ValueError, match="bulletin"):
        parse(text)
