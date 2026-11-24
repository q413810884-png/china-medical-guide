-- LOCAL PROPOSAL ONLY. Not in the deployment migration journal.
-- Production Schema approval required. No existing rows/tables are changed.
CREATE TABLE information_daily_metrics (
 day TEXT NOT NULL CHECK (length(day)=10 AND day GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
 event TEXT NOT NULL CHECK (event IN ('coverage_check','access_open','checkout_prepare')),
 page TEXT NOT NULL CHECK (page IN ('discovery','access')),
 channel TEXT NOT NULL CHECK (channel IN ('direct','google','bing','youtube','tiktok','instagram','facebook','reddit','other')),
 count INTEGER NOT NULL CHECK (typeof(count)='integer' AND count BETWEEN 1 AND 100000),
 PRIMARY KEY (day,event,page,channel),
 CHECK ((event='coverage_check' AND page='discovery') OR (event IN ('access_open','checkout_prepare') AND page='access'))
);
