"""Diagnostics: the massif and its bulletin, without the key."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.const import CONF_API_KEY
from homeassistant.core import HomeAssistant

from .coordinator import SnowConfigEntry


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: SnowConfigEntry) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data
    return {
        "entry": async_redact_data(dict(entry.data), {CONF_API_KEY}),
        "last_update_success": coordinator.last_update_success,
        "bulletin": coordinator.data,
    }
