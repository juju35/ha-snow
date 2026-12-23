"""Data update coordinator: the latest bulletin of a massif."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_API_KEY
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import ApiError, AuthError, BraApi
from .const import CONF_MASSIF, DOMAIN, OFF_SEASON_INTERVAL, UPDATE_INTERVAL

_LOGGER = logging.getLogger(__name__)

type SnowConfigEntry = ConfigEntry[SnowCoordinator]


class SnowCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Asks for the bulletin every hour, less often out of season."""

    config_entry: SnowConfigEntry

    def __init__(self, hass: HomeAssistant, entry: SnowConfigEntry) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=UPDATE_INTERVAL)
        self.api = BraApi(async_get_clientsession(hass), entry.data[CONF_API_KEY])

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            data = await self.api.async_bulletin(self.config_entry.data[CONF_MASSIF], dt_util.now())
        except AuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except ApiError as err:
            raise UpdateFailed(f"The avalanche bulletin could not be read: {err}") from err
        self.update_interval = UPDATE_INTERVAL if data["season"] else OFF_SEASON_INTERVAL
        return data
