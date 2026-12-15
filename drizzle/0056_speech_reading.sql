-- S06: the source's own publication date, from its feed (null when the feed gave none).
ALTER TABLE "reading_articles" ADD COLUMN "published_at" timestamp with time zone;
