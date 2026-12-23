"""Config flow: the key of Météo-France, then the massif; a key refused later is asked again."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.const import CONF_API_KEY
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)
from homeassistant.util.location import distance

from .api import ApiError, AuthError, BraApi, Massif, SubscriptionError
from .const import CONF_BOTTOM, CONF_MASSIF, CONF_TOP, DOMAIN, PORTAL_URL

LINK = {"url": PORTAL_URL}


class SnowConfigFlow(ConfigFlow, domain=DOMAIN):
    """One entry per massif."""

    VERSION = 1

    def __init__(self) -> None:
        self._key = ""
        self._massifs: list[Massif] = []

    async def _async_check(self, key: str) -> dict[str, str]:
        """Reads the massifs with a key; what is wrong, if anything."""
        self._key = key.strip()
        try:
            self._massifs = await BraApi(async_get_clientsession(self.hass), self._key).async_massifs()
        except SubscriptionError:
            return {"base": "not_subscribed"}
        except AuthError:
            return {"base": "invalid_auth"}
        except ApiError:
            return {"base": "cannot_connect"}
        return {}

    def _key_form(self, step: str, errors: dict[str, str]) -> ConfigFlowResult:
        known = [entry.data[CONF_API_KEY] for entry in self._async_current_entries()] if step == "user" else []
        default = self._key or next(iter(known), "")
        text = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))
        schema = vol.Schema({vol.Required(CONF_API_KEY, default=default): text})
        return self.async_show_form(step_id=step, data_schema=schema, errors=errors, description_placeholders=LINK)

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None and not (errors := await self._async_check(user_input[CONF_API_KEY])):
            return await self.async_step_massif()
        return self._key_form("user", errors)

    async def async_step_massif(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """The massifs, the nearest of the home first."""
        if user_input is not None:
            massif = next(massif for massif in self._massifs if str(massif.code) == user_input[CONF_MASSIF])
            await self.async_set_unique_id(str(massif.code))
            self._abort_if_unique_id_configured()
            data = {
                CONF_API_KEY: self._key,
                CONF_MASSIF: massif.code,
                CONF_BOTTOM: massif.bottom,
                CONF_TOP: massif.top,
            }
            return self.async_create_entry(title=massif.name, data=data)
        home = self.hass.config
        near = sorted(
            self._massifs, key=lambda m: distance(home.latitude, home.longitude, m.latitude, m.longitude) or 0
        )
        options = [SelectOptionDict(value=str(m.code), label=f"{m.name} ({m.mountain})") for m in near]
        select = SelectSelector(SelectSelectorConfig(options=options, mode=SelectSelectorMode.DROPDOWN))
        return self.async_show_form(step_id="massif", data_schema=vol.Schema({vol.Required(CONF_MASSIF): select}))

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Another key for a massif already followed."""
        errors: dict[str, str] = {}
        if user_input is not None and not (errors := await self._async_check(user_input[CONF_API_KEY])):
            return self.async_update_reload_and_abort(self._get_reauth_entry(), data_updates={CONF_API_KEY: self._key})
        return self._key_form("reauth_confirm", errors)
