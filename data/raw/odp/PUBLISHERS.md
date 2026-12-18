# Data publishers (open.data.gov.sa)

`publishers.csv` lists the 64 organisations that publish Health datasets on the Saudi Open Data Platform.
Each row has the platform's organisation id, a short name (MOH, MNGHA, SFDA…), official English and Arabic names,
type, website, the number of Health datasets on the platform, how many rows of `odp_indicators.csv` come from it,
and the platform's own logo URL (`https://open.data.gov.sa/odp-public/<id>/logo.webp`) and organisation page.

Join to `odp_indicators.csv` on `publisher` = `name_en` (all 4,016 rows match). Today the curated indicators come
from four publishers: MOH (3,881 rows), SCFHS (57), SRCA (40) and CHI (38).

Built by `../publishers/build_publishers.py` from the cached organisation records in `../cache/org/`.

Logos: the platform shows them on its Organizations page, but returns a block page to script downloads, so they
were not saved here. Save them from a browser, or ask each entity for its official logo. Show them as "Data source"
credits, so the site doesn't look endorsed by the entities.
