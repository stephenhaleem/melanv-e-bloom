DROP POLICY IF EXISTS "Review photos are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Review videos are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view site media" ON storage.objects;

DROP POLICY IF EXISTS "Site admins can update site media" ON storage.objects;
CREATE POLICY "Site admins can update site media" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'site-media' AND owner_id = (select auth.uid()::text) AND ((auth.jwt() -> 'app_metadata') ->> 'role') = 'admin')
WITH CHECK (bucket_id = 'site-media' AND owner_id = (select auth.uid()::text) AND ((auth.jwt() -> 'app_metadata') ->> 'role') = 'admin');