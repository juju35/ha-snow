# ha-snow

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-snow/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-snow/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-snow/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-snow/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-snow/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-snow/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-snow)](https://github.com/juju35/ha-snow/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-snow/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-snow/main/custom_components/snow/brand/icon.png" alt="Snow" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-snow">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://meteofrance.com"><img src="https://raw.githubusercontent.com/juju35/ha-snow/main/images/meteo_france.png" alt="Météo-France" height="48"></a>
</p>

Home Assistant integration for the **avalanche risk and the snow** of a French massif, from the daily bulletin of Météo-France. With a **Lovelace card** that draws the risk on a cross-section of the mountain, with the dangerous slopes, the snow depth and the fresh snow.

It helps to prepare an outing; it does not replace the official bulletin.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-snow&category=integration)

| Card | Type | What it shows |
|---|---|---|
| [Snow](#snow) | `custom:snow-card` | The mountain with the risk by altitude, the snow depth north and south, the slopes to avoid, the fresh snow day by day. A tap opens the bulletin. |
| [Snow mini](#snow-mini) | `custom:snow-mini-card` | The risk on the banner and where it applies under it, with a zoom to the full card. |

| Card | Mini card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/card.png" alt="Considerable risk above 2,200 m" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/mini.png" alt="Mini card" width="400"> |

## Features

- **Risk by altitude**, on the European scale from 1 to 5, and the days after, as sensors for your automations
- **Fresh snow** of the last days and of the next ones, and the altitude where the continuous snow begins
- The 35 massifs of the Alps, the Pyrenees and Corsica; one entry per massif
- Out of season, the card says so and the sensors are unknown
- Set up from the interface, 22 languages

### Snow

- A cross-section of the mountain in the colours of the risk, below and above the altitude where it changes
- **Snow depth** at each altitude, on the north and on the south slopes
- **Dangerous slopes** on a compass rose
- **Fresh snow**, day by day
- A tap opens **the bulletin**: triggering by a skier, natural avalanches, quality and stability of the snow, wind
- Illustrated header, by day or by night with a dark theme, where it snows when it has snowed in the massif; `prefers-reduced-motion` honoured

### Snow mini

- The risk on the banner, and where it applies under it
- A button opens the full card

## Prerequisites

- Home Assistant 2025.8 or later
- A **free API key** of Météo-France: on [portail-api.meteofrance.fr](https://portail-api.meteofrance.fr/), create an account, subscribe to **Données Publiques BRA**, then generate an *API Key*
- The bulletins are written **in French**, whatever the language of the card

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-snow&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-snow` — Type: **Integration**
3. Open **Snow** and click **Install**
4. Restart Home Assistant

### Manual

1. Download `snow.zip` from the [latest release](https://github.com/juju35/ha-snow/releases/latest)
2. Extract it to `/config/custom_components/snow/`
3. Restart Home Assistant and add the **Snow** integration
<!-- ha-marketplace:exclude-end -->

## Configuration

[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=snow)

**Settings → Devices & services → Add integration → Snow**: paste the key, then choose a massif, the nearest of your home first. For another massif, add the integration again: the key is already filled in.

### Entities

| Entity | State | Attributes |
|---|---|---|
| Avalanche risk | 1 to 5, the highest of the massif | `low`, `high` (and `low_later`, `high_later` when the risk changes during the day), `altitude`, `slopes`, `issued`, and the rest of the bulletin |
| Avalanche risk, next days | 1 to 5 | `date`, `comment` |
| Fresh snow | cm in the last 24 h, the most expected | `min`, `date`, `altitude` |
| Continuous snow, north slopes | m, the altitude where it begins | |
| Continuous snow, south slopes | m, the altitude where it begins | |

The attributes of the risk are for the card and are not recorded in the database, apart from its state.

### Automation

```yaml
triggers:
  - trigger: numeric_state
    entity_id: sensor.high_valley_avalanche_risk
    above: 2
actions:
  - action: notify.notify
    data:
      title: "Avalanche risk {{ trigger.to_state.state }} of 5"
      message: "{{ trigger.to_state.attributes.comment }}"
```

### Card

The integration serves the card and adds it to **Settings → Dashboards → Resources** (`/snow/snow-card.js`); with dashboard resources in YAML mode it is loaded on every page instead. There is nothing to copy to `/local/community/`.

#### Card types

| Card | Type |
|---|---|
| Snow | `custom:snow-card` |
| Snow mini | `custom:snow-mini-card` |

#### Visual editor

Edit a dashboard, click **Add card** and search for **Snow**. Every option is there, for both cards.

#### Minimal

```yaml
type: custom:snow-card
```

```yaml
type: custom:snow-mini-card
```

#### Options reference

| Option | Card | Type | Default | Description |
|---|---|---|---|---|
| `device` | both | string | the first massif | The massif to show |
| `title` | both | string | `Snow`, translated | Title of the header |
| `illustration_theme` | both | string | `auto` | `auto` (night with a dark theme), `day` or `night` |
| `animations` | both | boolean | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |

"Both": the mini card uses the option in its opened view, and its visual editor offers it too.

### Diagnostics

To report a problem, download the diagnostics from **Settings → Devices & services → Snow → ⋮ → Download diagnostics** and attach them to the issue (they are cleared of what is private).

## Screenshots

Considerable risk above 2,200 m:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/card.png" alt="Considerable risk above 2,200 m" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/card-dark.png" alt="Considerable risk above 2,200 m, dark" width="400"> |

The bulletin:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/bulletin.png" alt="The bulletin" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/bulletin-dark.png" alt="The bulletin, dark" width="400"> |

Low risk:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/low.png" alt="Low risk" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/low-dark.png" alt="Low risk, dark" width="400"> |

Out of season:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/off-season.png" alt="Out of season" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/off-season-dark.png" alt="Out of season, dark" width="400"> |

On a narrow column:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/narrow.png" alt="On a narrow column" width="280"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/narrow-dark.png" alt="On a narrow column, dark" width="280"> |

### Mini card

Mini card:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/mini.png" alt="Mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/mini-dark.png" alt="Mini card, dark" width="400"> |

### Animations

It snows in the header when it has snowed in the massif:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/snowfall.gif" alt="It snows in the header when it has snowed in the massif" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-snow/main/screenshots/snowfall-dark.gif" alt="It snows in the header when it has snowed in the massif, dark" width="400"> |

With `prefers-reduced-motion`, everything stays still.

## How it works

- The bulletin comes out once a day around 4 p.m., from November to spring. It is asked for every hour, every 12 hours out of season
- **The risk is an estimate for a whole massif**, on the day of the bulletin: a slope can be more dangerous than what it says. Read [the official bulletin](https://meteofrance.com/meteo-montagne), and learn from professionals
- When the risk rises during the day, both are drawn (« 2→3 ») and the mountain takes the colour of the higher one. A higher risk whose place is not given holds for the whole massif
- **An expired bulletin is never shown**: past its validity, or when it is missing in winter, the sensors are unknown and the card says so
- **Fresh snow** is estimated at one altitude, given under the bars; two numbers are the least and the most
- The key is kept in Home Assistant, sent only to Météo-France, and left out of the diagnostics. A key that is refused asks for a new one
- Data: [Météo-France](https://meteofrance.com/), avalanche bulletins (BRA), under the French Open Licence (Etalab). This project is not affiliated with it. The massif of the screenshots is fictional.

To debug:

```yaml
logger:
  logs:
    custom_components.snow: debug
```

## Development

```bash
pip install -r requirements_test.txt && pytest
node --test test/*.test.mjs
python scripts/screenshots.py   # README captures (Playwright + ffmpeg)
```

The card is one classic script, `custom_components/snow/frontend/snow-card.js`, without a build. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump the version in `custom_components/snow/manifest.json`, `const.py` and `SNOW_CARD_VERSION` in the card
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-snow/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it creates the tag and the GitHub release with the changelog sections as notes

## Translations

The integration and the card follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português | `pt` |
| Português (Brasil) | `pt-BR` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-snow/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
