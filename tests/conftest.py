"""Fixtures: a bulletin and the list of the massifs, shaped like the real ones, with made-up texts."""

from __future__ import annotations

from typing import Any

import pytest
from freezegun.api import FrozenDateTimeFactory
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.snow import api
from custom_components.snow.const import DOMAIN

MASSIFS_URL = f"{api.BASE}/liste-massifs"
BULLETIN_URL = f"{api.BASE}/massif/BRA?id-massif=4&format=xml"
RISK = 'RISQUE1="2" LOC1="&lt;2200" ALTITUDE="2200" RISQUE2="3" LOC2="&gt;2200"'
MESSAGE = '<?xml version="1.0"?><message><![CDATA[La saison est terminée,\nrendez-vous début novembre.]]></message>'


def bulletin(risk: str = RISK, top: str = "3", rest: str | None = None) -> str:
    """The XML of a bulletin."""
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>
<BULLETINS_NEIGE_AVALANCHE ID="4" MASSIF="Vallon" DATEBULLETIN="2026-12-22T16:00:00" DATEVALIDITE="2026-12-23T18:00:00">
  <CARTOUCHERISQUE>
    <RISQUE {risk} RISQUEMAXI="{top}" COMMENTAIRE="Marqué en  altitude." RISQUEMAXIJ2="2"
      DATE_RISQUE_J2="2026-12-24T00:00:00"/>
    <PENTE NE="true" E="true" SE="false" S="false" SW="false" W="false" NW="false" N="true"/>
    <ACCIDENTEL><![CDATA[Plaques faciles à déclencher]]></ACCIDENTEL>
    <NATUREL><![CDATA[Quelques coulées]]></NATUREL>
    <RisqueJ2><![CDATA[En baisse]]></RisqueJ2>
    <CommentaireRisqueJ2/>
  </CARTOUCHERISQUE>
  {BODY if rest is None else rest}
</BULLETINS_NEIGE_AVALANCHE>"""


BODY = """<STABILITE><TITRE><![CDATA[Neige soufflée]]></TITRE>
    <TEXTESANSTITRE><![CDATA[Premier point. \n\n\n\nSecond point.]]></TEXTESANSTITRE></STABILITE>
  <QUALITE><TEXTE><![CDATA[Froide]]></TEXTE></QUALITE>
  <ENNEIGEMENT DATE="2026-12-22T00:00:00" LimiteSud="1700" LimiteNord="1300">
    <NIVEAU ALTI="1500" N="35" S="10"/><NIVEAU ALTI="2000" N="92" S=""/></ENNEIGEMENT>
  <NEIGEFRAICHE ALTITUDESS="1800">
    <NEIGE24H DATE="2026-12-21T00:00:00" SS24Min="0" SS24Max="0"/>
    <NEIGE24H DATE="2026-12-22T00:00:00" SS24Min="15" SS24Max="20"/>
    <NEIGE24H DATE="2026-12-23T00:00:00" SS24Min="30" SS24Max="40"/></NEIGEFRAICHE>
  <METEO ALTITUDEVENT1="2000" ALTITUDEVENT2="3000">
    <ECHEANCE DATE="2026-12-23T06:00:00" FF1="45" DD1="N" FF2="60" DD2="N"/>
    <ECHEANCE DATE="2026-12-23T12:00:00" FF1="45" DD1="N" FF2="85" DD2="NO"/></METEO>"""


def massif(code: int, name: str, latitude: float) -> dict[str, Any]:
    place = {"lat_center": latitude, "lon_center": 6.5, "ele_min": 500, "ele_max": 2900}
    return {"type": "Feature", "properties": {"code": code, "title": name, "mountain": "Alpes", **place}}


MASSIFS = {"type": "FeatureCollection", "features": [massif(9, "Cime", 44.0), massif(4, "Vallon", 45.7)]}


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Load custom_components/ in every test."""
    yield


@pytest.fixture(autouse=True)
def morning(freezer: FrozenDateTimeFactory) -> FrozenDateTimeFactory:
    """The bulletin of the fixtures holds until 6 p.m."""
    freezer.move_to("2026-12-23T08:00:00+00:00")
    return freezer


@pytest.fixture
def service(aioclient_mock: AiohttpClientMocker) -> AiohttpClientMocker:
    aioclient_mock.get(MASSIFS_URL, json=MASSIFS)
    aioclient_mock.get(BULLETIN_URL, text=bulletin())
    return aioclient_mock


@pytest.fixture
def entry() -> MockConfigEntry:
    data = {"api_key": "secret-key", "massif": 4, "bottom": 500, "top": 2900}
    return MockConfigEntry(domain=DOMAIN, title="Vallon", unique_id="4", data=data)
