# Supabase storage setup

Create two **private** buckets in the Supabase dashboard:

1. `po-pdfs`
2. `customer-folders`

For the demo, authenticated users upload via the service role in API routes. Optional RLS policies on `storage.objects` can mirror org membership; the app uses the service role for uploads after auth checks.