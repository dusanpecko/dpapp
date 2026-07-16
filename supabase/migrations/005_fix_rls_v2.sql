-- Len povoliť INSERT pre farnosti (ak už update profilu existuje)

CREATE POLICY "Authenticated users can create sites"
ON sites FOR INSERT
TO authenticated
WITH CHECK (true);
