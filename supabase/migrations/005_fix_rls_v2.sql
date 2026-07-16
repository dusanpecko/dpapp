-- Len povoliť INSERT pre farnosti (ak už update profilu existuje)

CREATE POLICY "Authenticated users can create parishes"
ON parishes FOR INSERT
TO authenticated
WITH CHECK (true);
