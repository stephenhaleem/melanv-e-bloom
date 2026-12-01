REVOKE SELECT ON public.reviews FROM anon, authenticated;
GRANT SELECT (id, product_id, name, rating, title, body, photo_urls, video_urls, created_at) ON public.reviews TO anon, authenticated;
GRANT ALL ON public.reviews TO service_role;

DROP POLICY IF EXISTS "Review photos can be deleted publicly" ON storage.objects;
DROP POLICY IF EXISTS "Review photos can be updated publicly" ON storage.objects;
DROP POLICY IF EXISTS "Review videos can be deleted publicly" ON storage.objects;
DROP POLICY IF EXISTS "Review videos can be updated publicly" ON storage.objects;

DROP POLICY IF EXISTS "Review photos can be uploaded publicly" ON storage.objects;
CREATE POLICY "Review photos can be uploaded publicly" ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'review-photos' AND array_length(storage.foldername(name), 1) = 1
  AND lower(storage.extension(name)) IN ('jpg','jpeg','png','webp','heic','gif'));

DROP POLICY IF EXISTS "Review videos can be uploaded publicly" ON storage.objects;
CREATE POLICY "Review videos can be uploaded publicly" ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'review-videos' AND array_length(storage.foldername(name), 1) = 1
  AND lower(storage.extension(name)) IN ('mp4','mov','webm','m4v'));