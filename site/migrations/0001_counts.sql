-- Anonymous daily totals for the site's statistics page. See notes/analytics.md.
--
-- One row is a counter, not an event: "on this day, this thing happened n times, with these plain
-- attributes". There is no timestamp, no visitor or session identifier, no IP address, no user-agent,
-- no full referrer address, no query string and nothing a visitor typed or chose.
CREATE TABLE IF NOT EXISTS counts (
  day       TEXT NOT NULL,              -- YYYY-MM-DD, Eastern time
  event     TEXT NOT NULL,              -- what happened: pageview, visit, consult, email, phone, portal, ...
  page      TEXT NOT NULL,              -- which page: /, /fees/, ...
  placement TEXT NOT NULL DEFAULT '',   -- where on the page the button sits: header, hero, footer, ...
  target    TEXT NOT NULL DEFAULT '',   -- outside links only: the domain linked to
  ref       TEXT NOT NULL DEFAULT '',   -- visits only: the referring site's domain, or "direct"
  country   TEXT NOT NULL DEFAULT '',   -- approximate place, from Cloudflare (two-letter country)
  region    TEXT NOT NULL DEFAULT '',   -- state or region name
  city      TEXT NOT NULL DEFAULT '',
  device    TEXT NOT NULL DEFAULT '',   -- phone, tablet or computer
  n         INTEGER NOT NULL DEFAULT 0, -- how many times
  PRIMARY KEY (day, event, page, placement, target, ref, country, region, city, device)
) WITHOUT ROWID;
