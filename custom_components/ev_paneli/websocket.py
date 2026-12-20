"""Panelin kullandığı websocket komutları."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.system_info import async_get_system_info
from homeassistant.loader import async_get_custom_components

from .const import DOMAIN, VERSION

_SYSTEM_KEYS = (
    "installation_type",
    "version",
    "docker",
    "hassio",
    "virtualenv",
    "os_name",
    "os_version",
    "arch",
    "python_version",
    "timezone",
)

_PROBLEM_STATES = {
    ConfigEntryState.SETUP_ERROR,
    ConfigEntryState.SETUP_RETRY,
    ConfigEntryState.MIGRATION_ERROR,
    ConfigEntryState.FAILED_UNLOAD,
}


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_settings_get)
    websocket_api.async_register_command(hass, ws_settings_set)
    websocket_api.async_register_command(hass, ws_system)


@websocket_api.websocket_command({vol.Required("type"): "ev_paneli/settings/get"})
@callback
def ws_settings_get(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """Paylaşılan panel ayarlarını döndür (gizlenenler, favoriler...)."""
    settings = hass.data.get(DOMAIN, {}).get("settings", {})
    connection.send_result(msg["id"], {"settings": settings, "version": VERSION})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): "ev_paneli/settings/set", vol.Required("settings"): dict}
)
@websocket_api.async_response
async def ws_settings_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """Panel ayarlarını kaydet (yalnızca yöneticiler)."""
    data = hass.data.get(DOMAIN)
    if not data or "store" not in data:
        connection.send_error(msg["id"], "not_ready", "Ev Paneli is not set up")
        return
    data["settings"] = msg["settings"]
    await data["store"].async_save(msg["settings"])
    connection.send_result(msg["id"], {"ok": True})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "ev_paneli/system"})
@websocket_api.async_response
async def ws_system(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """Kurulum türü (Docker, OS...), sorunlu entegrasyonlar ve özel entegrasyonlar."""
    info = await async_get_system_info(hass)
    custom = await async_get_custom_components(hass)

    problems: list[dict[str, Any]] = []
    not_loaded: list[dict[str, Any]] = []
    for entry in hass.config_entries.async_entries():
        item = {
            "entry_id": entry.entry_id,
            "domain": entry.domain,
            "title": entry.title,
            "state": entry.state.value,
            "reason": entry.reason,
        }
        if entry.state in _PROBLEM_STATES:
            problems.append(item)
        elif entry.state is ConfigEntryState.NOT_LOADED and entry.disabled_by is None:
            not_loaded.append(item)

    connection.send_result(
        msg["id"],
        {
            "system": {key: info.get(key) for key in _SYSTEM_KEYS},
            "failed_entries": problems,
            "not_loaded_entries": not_loaded,
            "custom_integrations": sorted(
                (
                    {
                        "domain": integ.domain,
                        "name": integ.name,
                        "version": str(integ.version) if integ.version else None,
                    }
                    for integ in custom.values()
                ),
                key=lambda i: i["name"].lower(),
            ),
            "entry_count": len(hass.config_entries.async_entries()),
        },
    )
