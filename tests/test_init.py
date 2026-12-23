"""The integration: its sensors, the season, the key, the settings."""

from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.config_entries import SOURCE_REAUTH, SOURCE_USER, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.snow.const import DOMAIN
from custom_components.snow.diagnostics import async_get_config_entry_diagnostics

from .conftest import BULLETIN_URL, MASSIFS, MASSIFS_URL, MESSAGE


async def _setup(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


def _state(hass: HomeAssistant, key: str):
    return hass.states.get(f"sensor.vallon_{key}")


async def test_sensors(hass: HomeAssistant, service, entry) -> None:
    await _setup(hass, entry)
    risk = _state(hass, "avalanche_risk")
    assert risk.state == "3"
    assert (risk.attributes["altitude"], risk.attributes["bottom"], risk.attributes["top"]) == (2200, 500, 2900)
    assert _state(hass, "avalanche_risk_next_days").state == "2"
    assert _state(hass, "avalanche_risk_next_days").attributes["date"] == "2026-12-24"
    assert _state(hass, "fresh_snow").state == "20"
    assert _state(hass, "fresh_snow").attributes["min"] == 15
    assert _state(hass, "continuous_snow_north_slopes").state == "1300"
    assert _state(hass, "continuous_snow_south_slopes").state == "1700"
    assert service.mock_calls[0][3]["apikey"] == "secret-key"


@pytest.mark.parametrize(("answer", "month"), [({"text": MESSAGE}, "12"), ({"status": 404}, "07")])
async def test_out_of_season(hass: HomeAssistant, aioclient_mock, entry, freezer, answer, month) -> None:
    freezer.move_to(f"2026-{month}-15T08:00:00+00:00")
    aioclient_mock.get(BULLETIN_URL, **answer)
    await _setup(hass, entry)
    assert _state(hass, "avalanche_risk").state == "unknown"
    assert _state(hass, "avalanche_risk").attributes["season"] is False
    assert _state(hass, "fresh_snow").state == "unknown"
    assert entry.runtime_data.update_interval == timedelta(hours=12)


async def test_nothing_in_winter_is_not_the_end_of_the_season(hass: HomeAssistant, service, entry) -> None:
    await _setup(hass, entry)
    service.clear_requests()
    service.get(BULLETIN_URL, status=404)
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()
    risk = _state(hass, "avalanche_risk")
    assert (risk.state, risk.attributes["season"], risk.attributes["current"]) == ("unknown", True, False)
    assert entry.runtime_data.update_interval == timedelta(hours=1)


async def test_an_expired_bulletin_says_nothing(hass: HomeAssistant, service, entry, freezer) -> None:
    await _setup(hass, entry)
    freezer.move_to("2026-12-30T08:00:00+00:00")
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()
    for key in ("avalanche_risk", "avalanche_risk_next_days", "fresh_snow", "continuous_snow_north_slopes"):
        assert _state(hass, key).state == "unknown"
    assert "altitude" not in _state(hass, "avalanche_risk").attributes


async def test_an_old_risk_is_never_shown(hass: HomeAssistant, service, entry) -> None:
    await _setup(hass, entry)
    service.clear_requests()
    service.get(BULLETIN_URL, status=500)
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()
    assert _state(hass, "avalanche_risk").state == "unavailable"


@pytest.mark.parametrize("status", [401, 403])
async def test_key_refused_then_replaced(hass: HomeAssistant, aioclient_mock, entry, service, status) -> None:
    aioclient_mock.clear_requests()
    aioclient_mock.get(BULLETIN_URL, status=status)
    await _setup(hass, entry)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    flow = hass.config_entries.flow.async_progress()[0]
    assert flow["context"]["source"] == SOURCE_REAUTH
    aioclient_mock.clear_requests()
    aioclient_mock.get(MASSIFS_URL, json=MASSIFS)
    aioclient_mock.get(BULLETIN_URL, text=MESSAGE)
    result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"api_key": " new-key "})
    assert result["reason"] == "reauth_successful"
    await hass.async_block_till_done()
    assert entry.data["api_key"] == "new-key"
    assert entry.state is ConfigEntryState.LOADED


@pytest.mark.parametrize(
    ("answer", "error"),
    [
        ({"status": 401}, "invalid_auth"),
        ({"status": 403}, "not_subscribed"),
        ({"status": 500}, "cannot_connect"),
        ({"status": 404}, "cannot_connect"),
        ({"text": "<html>"}, "cannot_connect"),
        ({"exc": TimeoutError}, "cannot_connect"),
    ],
)
async def test_config_errors_then_fine(hass: HomeAssistant, aioclient_mock, answer, error) -> None:
    aioclient_mock.get(MASSIFS_URL, **answer)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"api_key": "a"})
    assert result["errors"] == {"base": error}
    aioclient_mock.clear_requests()
    aioclient_mock.get(MASSIFS_URL, json=MASSIFS)
    aioclient_mock.get(BULLETIN_URL, text=MESSAGE)
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"api_key": "b"})
    assert result["step_id"] == "massif"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"massif": "4"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Vallon"
    assert result["data"] == {"api_key": "b", "massif": 4, "bottom": 500, "top": 2900}
    await hass.async_block_till_done()


async def test_nearest_first_and_only_once(hass: HomeAssistant, service, entry) -> None:
    hass.config.latitude, hass.config.longitude = 45.8, 6.4
    await _setup(hass, entry)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    # The key of the first massif is proposed for the next one.
    assert result["data_schema"]({}) == {"api_key": "secret-key"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"api_key": "secret-key"})
    options = next(iter(result["data_schema"].schema.values())).config["options"]
    assert [option["label"] for option in options] == ["Vallon (Alpes)", "Cime (Alpes)"]
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"massif": "4"})
    assert result["reason"] == "already_configured"


async def test_diagnostics_without_the_key(hass: HomeAssistant, service, entry) -> None:
    await _setup(hass, entry)
    found = await async_get_config_entry_diagnostics(hass, entry)
    assert found["bulletin"]["risk"] == 3
    assert "secret-key" not in str(found)
