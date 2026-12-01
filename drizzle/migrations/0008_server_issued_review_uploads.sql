DROP POLICY IF EXISTS "Review photos can be uploaded publicly" ON storage.objects;
DROP POLICY IF EXISTS "Review videos can be uploaded publicly" ON storage.objects;

DROP POLICY IF EXISTS "Site admins can upload site media" ON storage.objects;
CREATE POLICY "Site admins can upload site media" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'site-media' AND owner_id = (select auth.uid()::text) AND ((auth.jwt() -> 'app_metadata') ->> 'role') = 'admin');