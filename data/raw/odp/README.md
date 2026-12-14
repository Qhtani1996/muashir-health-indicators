# Saudi Open Data Platform series

`odp_indicators.csv` holds health series curated from the Saudi Open Data Platform
(https://open.data.gov.sa). The portal blocks servers outside Saudi Arabia, so the raw files are
downloaded and curated on a machine in the Kingdom with `fetch_odp.py`, and only the tidy result
is committed here. `python -m pipeline.odp` reads it; the "Saudi regions" page appears when it exists.

Licence: Saudi Open Data License, https://open.data.gov.sa/en/pages/policies/license.
Credit each series as "Saudi Open Data Platform (open.data.gov.sa), <publisher>".
