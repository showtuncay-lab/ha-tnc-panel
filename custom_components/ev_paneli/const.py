"""Ev Paneli sabitleri."""

DOMAIN = "ev_paneli"
VERSION = "0.1.0"

PANEL_URL = "ev-paneli"
PANEL_COMPONENT = "ev-paneli-panel"
STATIC_URL = "/ev_paneli_static"

CONF_TITLE = "title"
CONF_ICON = "icon"
CONF_REQUIRE_ADMIN = "require_admin"

DEFAULT_TITLE = "Ev Paneli"
DEFAULT_ICON = "mdi:home-heart"

STORAGE_KEY = f"{DOMAIN}.settings"
STORAGE_VERSION = 1
