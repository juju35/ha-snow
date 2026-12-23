"""Client of the avalanche bulletins of Météo-France (API « DPBRA »), with a free key."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from aiohttp import ClientError, ClientSession, ClientTimeout
from homeassistant.util.json import json_loads

from .bulletin import expired, parse

BASE = "https://public-api.meteofrance.fr/public/DPBRA/v1"
# The bulletins stop in the spring and start again in November.
OFF_SEASON = range(5, 11)
TIMEOUT = ClientTimeout(total=30)


class ApiError(Exception):
    """The service could not be read."""


class AuthError(ApiError):
    """The key is refused."""


class SubscriptionError(AuthError):
    """The key is good, without a subscription to the bulletins."""


@dataclass(slots=True)
class Massif:
    """A massif, with its lowest and highest altitudes."""

    code: int
    name: str
    mountain: str
    latitude: float
    longitude: float
    bottom: int
    top: int


class BraApi:
    """The bulletins."""

    def __init__(self, session: ClientSession, key: str) -> None:
        self._session = session
        self._headers = {"apikey": key, "Accept": "*/*"}

    async def _async_get(self, path: str, params: dict[str, str] | None = None) -> bytes | None:
        """The answer; None when there is nothing at this address."""
        try:
            async with self._session.get(
                f"{BASE}/{path}", params=params, headers=self._headers, timeout=TIMEOUT
            ) as response:
                if response.status == 401:
                    raise AuthError("the key is refused")
                if response.status == 403:
                    raise SubscriptionError("the key has no subscription to the bulletins")
                if response.status == 404:
                    return None
                if response.status != 200:
                    raise ApiError(f"HTTP {response.status}")
                return await response.read()
        except (ClientError, TimeoutError) as err:
            raise ApiError(type(err).__name__) from err

    async def async_massifs(self) -> list[Massif]:
        """Every massif with a bulletin."""
        try:
            features: Any = json_loads(await self._async_get("liste-massifs") or b"")
            rows = [feature["properties"] for feature in features["features"]]
            return [
                Massif(
                    code=int(row["code"]),
                    name=str(row["title"]),
                    mountain=str(row.get("mountain") or ""),
                    latitude=float(row["lat_center"]),
                    longitude=float(row["lon_center"]),
                    bottom=int(row.get("ele_min") or 500),
                    top=int(row.get("ele_max") or 3000),
                )
                for row in rows
            ]
        except (KeyError, TypeError, ValueError) as err:
            raise ApiError("unexpected answer") from err

    async def async_bulletin(self, code: int, now: datetime) -> dict[str, Any]:
        """The latest bulletin of a massif; `current` is False when there is none that holds now."""
        raw = await self._async_get("massif/BRA", {"id-massif": str(code), "format": "xml"})
        if raw is None:
            # Nothing at this address: the end of the season, or, in winter, a bulletin that is missing.
            return {"season": now.month not in OFF_SEASON, "current": False, "message": ""}
        try:
            data = parse(raw)
        except ValueError as err:
            raise ApiError(str(err)) from err
        if data["current"] and expired(data, now):
            return {"season": True, "current": False, "message": ""}
        return data
