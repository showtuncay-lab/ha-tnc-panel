"""Ev Paneli: Home Assistant'taki alanları, cihazları ve otomasyonları
otomatik bulan, kenar çubuğunda tam ekran bir gösterge paneli."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType

from . import websocket
from .const import (
    CONF_ICON,
    CONF_REQUIRE_ADMIN,
    CONF_TITLE,
    DEFAULT_ICON,
    DEFAULT_TITLE,
    DOMAIN,
    PANEL_COMPONENT,
    PANEL_URL,
    STATIC_URL,
    STORAGE_KEY,
    STORAGE_VERSION,
    VERSION,
)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Ortak kaynakları bir kez kur (statik dosyalar, websocket komutları)."""
    data = hass.data.setdefault(DOMAIN, {})

    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                STATIC_URL,
                str(Path(__file__).parent / "frontend"),
                cache_headers=False,
            )
        ]
    )
    websocket.async_register(hass)

    store: Store[dict] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    data["store"] = store
    data["settings"] = await store.async_load() or {}
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Kenar çubuğu panelini kaydet."""
    options = {**entry.data, **entry.options}

    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name=PANEL_COMPONENT,
        sidebar_title=options.get(CONF_TITLE, DEFAULT_TITLE),
        sidebar_icon=options.get(CONF_ICON, DEFAULT_ICON),
        module_url=f"{STATIC_URL}/ev-paneli.js?v={VERSION}",
        embed_iframe=False,
        require_admin=options.get(CONF_REQUIRE_ADMIN, False),
        config={"version": VERSION},
    )

    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Paneli kenar çubuğundan kaldır."""
    frontend.async_remove_panel(hass, PANEL_URL)
    return True


async def _async_options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Başlık/simge değişince paneli yeniden kaydet."""
    await hass.config_entries.async_reload(entry.entry_id)
