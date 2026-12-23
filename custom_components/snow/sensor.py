"""Sensors: the avalanche risk, the fresh snow, where the continuous snow begins."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import MATCH_ALL, UnitOfLength
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .bulletin import last_fall
from .const import CONF_BOTTOM, CONF_TOP
from .coordinator import SnowConfigEntry, SnowCoordinator
from .entity import SnowEntity


@dataclass(frozen=True, kw_only=True)
class SnowSensorDescription(SensorEntityDescription):
    """A number of the bulletin, None without a current bulletin."""

    value: Callable[[dict[str, Any]], int | None]
    attributes: Callable[[dict[str, Any]], dict[str, Any]] = lambda data: {}


def _next(data: dict[str, Any]) -> dict[str, Any]:
    return {"date": data["next"]["date"], "comment": data["next"]["comment"]}


def _fall(data: dict[str, Any]) -> dict[str, Any]:
    day = last_fall(data) or {}
    return {"min": day.get("min"), "date": day.get("date"), "altitude": data["fresh"]["altitude"]}


SENSORS = (
    SnowSensorDescription(key="risk_next", value=lambda data: data["next"]["risk"], attributes=_next),
    SnowSensorDescription(
        key="fresh_snow",
        device_class=SensorDeviceClass.DISTANCE,
        native_unit_of_measurement=UnitOfLength.CENTIMETERS,
        value=lambda data: (last_fall(data) or {}).get("max"),
        attributes=_fall,
    ),
    SnowSensorDescription(
        key="snow_line_north",
        device_class=SensorDeviceClass.DISTANCE,
        native_unit_of_measurement=UnitOfLength.METERS,
        value=lambda data: data["snow"]["north"],
    ),
    SnowSensorDescription(
        key="snow_line_south",
        device_class=SensorDeviceClass.DISTANCE,
        native_unit_of_measurement=UnitOfLength.METERS,
        value=lambda data: data["snow"]["south"],
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: SnowConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator = entry.runtime_data
    async_add_entities([RiskSensor(coordinator), *(SnowSensor(coordinator, description) for description in SENSORS)])


class RiskSensor(SnowEntity, SensorEntity):
    """The highest risk of the massif; the bulletin, for the card, is not recorded in the database."""

    _attr_state_class = SensorStateClass.MEASUREMENT
    _unrecorded_attributes = frozenset({MATCH_ALL})

    def __init__(self, coordinator: SnowCoordinator) -> None:
        super().__init__(coordinator, "risk")

    @property
    def native_value(self) -> int | None:
        return self.coordinator.data.get("risk")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        data = self.coordinator.config_entry.data
        return {**self.coordinator.data, "bottom": data[CONF_BOTTOM], "top": data[CONF_TOP]}


class SnowSensor(SnowEntity, SensorEntity):
    """A number of the bulletin."""

    entity_description: SnowSensorDescription
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: SnowCoordinator, description: SnowSensorDescription) -> None:
        super().__init__(coordinator, description.key)
        self.entity_description = description

    @property
    def native_value(self) -> int | None:
        data = self.coordinator.data
        return self.entity_description.value(data) if data["current"] else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        data = self.coordinator.data
        return self.entity_description.attributes(data) if data["current"] else {}
