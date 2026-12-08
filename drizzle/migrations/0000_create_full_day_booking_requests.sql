CREATE TABLE public.booking_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date date NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  occasion text NOT NULL,
  guest_count integer,
  notes text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT booking_requests_name_length CHECK (char_length(customer_name) BETWEEN 2 AND 100),
  CONSTRAINT booking_requests_phone_format CHECK (phone ~ '^[0-9]{10,13}$'),
  CONSTRAINT booking_requests_occasion_length CHECK (char_length(occasion) BETWEEN 2 AND 80),
  CONSTRAINT booking_requests_guest_count_valid CHECK (guest_count IS NULL OR guest_count BETWEEN 1 AND 1000),
  CONSTRAINT booking_requests_notes_length CHECK (notes IS NULL OR char_length(notes) <= 1000),
  CONSTRAINT booking_requests_status_valid CHECK (status IN ('pending', 'confirmed', 'cancelled', 'rejected'))
);

GRANT INSERT ON public.booking_requests TO anon, authenticated;
GRANT ALL ON public.booking_requests TO service_role;

ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can create pending booking requests"
ON public.booking_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'pending');

CREATE UNIQUE INDEX booking_requests_one_active_request_per_day
ON public.booking_requests (event_date)
WHERE status IN ('pending', 'confirmed');

CREATE OR REPLACE FUNCTION public.validate_booking_request()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  minimum_date date;
  maximum_date date;
BEGIN
  NEW.customer_name := btrim(NEW.customer_name);
  NEW.phone := regexp_replace(NEW.phone, '[^0-9]', '', 'g');
  NEW.occasion := btrim(NEW.occasion);
  NEW.notes := NULLIF(btrim(NEW.notes), '');
  NEW.updated_at := now();

  minimum_date := greatest((now() AT TIME ZONE 'America/Sao_Paulo')::date, date '2026-12-08');
  maximum_date := (minimum_date + interval '1 year - 1 day')::date;

  IF NEW.event_date < minimum_date OR NEW.event_date > maximum_date THEN
    RAISE EXCEPTION 'Booking date must be between % and %', minimum_date, maximum_date;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_booking_request_before_write
BEFORE INSERT OR UPDATE ON public.booking_requests
FOR EACH ROW
EXECUTE FUNCTION public.validate_booking_request();

CREATE OR REPLACE FUNCTION public.booking_availability(_start_date date, _end_date date)
RETURNS TABLE (event_date date, status text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT requests.event_date, requests.status
  FROM public.booking_requests AS requests
  WHERE requests.event_date BETWEEN _start_date AND _end_date
    AND requests.status IN ('pending', 'confirmed')
  ORDER BY requests.event_date;
$$;

REVOKE ALL ON FUNCTION public.booking_availability(date, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.booking_availability(date, date) TO anon, authenticated, service_role;