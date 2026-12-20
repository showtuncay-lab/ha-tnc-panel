"""Ev Paneli kurulum ve seçenek akışları."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    CONF_ICON,
    CONF_REQUIRE_ADMIN,
    CONF_TITLE,
    DEFAULT_ICON,
    DEFAULT_TITLE,
    DOMAIN,
)


def _schema(current: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_TITLE, default=current.get(CONF_TITLE, DEFAULT_TITLE)): str,
            vol.Required(
                CONF_ICON, default=current.get(CONF_ICON, DEFAULT_ICON)
            ): selector.IconSelector(),
            vol.Required(
                CONF_REQUIRE_ADMIN, default=current.get(CONF_REQUIRE_ADMIN, False)
            ): bool,
        }
    )


class EvPaneliConfigFlow(ConfigFlow, domain=DOMAIN):
    """Tek adımlık kurulum."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(
                title=user_input[CONF_TITLE], data={}, options=user_input
            )
        return self.async_show_form(step_id="user", data_schema=_schema({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return EvPaneliOptionsFlow()


class EvPaneliOptionsFlow(OptionsFlow):
    """Başlık, simge ve yetki ayarları."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)
        current = {**self.config_entry.data, **self.config_entry.options}
        return self.async_show_form(step_id="init", data_schema=_schema(current))
