DROP POLICY IF EXISTS "Anyone can submit a review" ON public.reviews;
CREATE POLICY "Anyone can submit a review" ON public.reviews FOR INSERT TO anon, authenticated
WITH CHECK (
  rating BETWEEN 1 AND 5
  AND char_length(name) BETWEEN 1 AND 100
  AND char_length(body) BETWEEN 1 AND 5000
  AND char_length(product_id) BETWEEN 1 AND 200
  AND (title IS NULL OR char_length(title) <= 200)
  AND (email IS NULL OR char_length(email) <= 320)
  AND coalesce(array_length(photo_urls, 1), 0) <= 6
  AND coalesce(array_length(video_urls, 1), 0) <= 6
);
DROP POLICY IF EXISTS "Anyone can read reviews" ON public.reviews;
CREATE POLICY "Anyone can read reviews" ON public.reviews FOR SELECT TO anon, authenticated
USING (char_length(product_id) > 0);