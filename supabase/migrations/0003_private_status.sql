-- Placeview: add the "private" listing status.
-- Run this file ON ITS OWN, then run 0004. (Postgres cannot use a new enum value in the same
-- transaction that creates it, and the Supabase SQL editor may run a pasted script as one transaction.)

alter type publication_status add value if not exists 'private';
