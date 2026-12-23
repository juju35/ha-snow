"""Constants for the Snow integration."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "snow"
VERSION: Final = "1.0.0"

# The Lovelace card served by the integration.
CARD_URL: Final = f"/{DOMAIN}/snow-card.js"
CARD_FILE: Final = "snow-card.js"

CONF_MASSIF: Final = "massif"
CONF_BOTTOM: Final = "bottom"
CONF_TOP: Final = "top"

PORTAL_URL: Final = "https://portail-api.meteofrance.fr/"

# One bulletin a day, around 4 p.m., sometimes corrected later.
UPDATE_INTERVAL: Final = timedelta(hours=1)
OFF_SEASON_INTERVAL: Final = timedelta(hours=12)
