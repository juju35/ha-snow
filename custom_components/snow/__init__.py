"""The avalanche risk and the snow of a French massif, from the bulletins of Météo-France."""

from __future__ import annotations

from homeassistant.const import Platform
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import DOMAIN
from .coordinator import SnowConfigEntry, SnowCoordinator
from .frontend import async_register_resource, async_remove_resource, async_setup_frontend

PLATFORMS: list[Platform] = [Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the card and load it on every dashboard."""
    await async_setup_frontend(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: SnowConfigEntry) -> bool:
    """Set up a massif."""
    if hass.state is CoreState.running:
        # async_setup runs once per start: when the last entry was removed (which drops the card resource) and one is
        # added again, the resource has to come back without a restart.
        await async_register_resource(hass)
    coordinator = SnowCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: SnowConfigEntry) -> bool:
    """Unload a massif."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: SnowConfigEntry) -> None:
    """Drop the card resource with the last massif."""
    if not [other for other in hass.config_entries.async_entries(DOMAIN) if other.entry_id != entry.entry_id]:
        await async_remove_resource(hass)
