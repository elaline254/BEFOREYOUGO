-- The authenticated client needs table privileges in addition to RLS policies.
-- Row-level security continues to restrict inserts and updates to the listing owner.
GRANT INSERT, UPDATE ON TABLE public.listings TO authenticated;
