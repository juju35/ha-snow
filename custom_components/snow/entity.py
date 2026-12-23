"""Base entity: one service device per massif."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import SnowCoordinator


class SnowEntity(CoordinatorEntity[SnowCoordinator]):
    """An entity of a massif."""

    _attr_has_entity_name = True
    _attr_attribution = "Météo-France"

    def __init__(self, coordinator: SnowCoordinator, key: str) -> None:
        super().__init__(coordinator)
        entry = coordinator.config_entry
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.unique_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, str(entry.unique_id))},
            name=entry.title,
            manufacturer="Météo-France",
            entry_type=DeviceEntryType.SERVICE,
            configuration_url="https://meteofrance.com/meteo-montagne",
        )
