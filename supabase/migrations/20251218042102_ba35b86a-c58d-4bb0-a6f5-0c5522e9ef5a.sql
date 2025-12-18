-- Create table for coffee recipients
CREATE TABLE public.coffee_recipients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.coffee_recipients ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read (public dashboard)
CREATE POLICY "Anyone can view coffee recipients" 
ON public.coffee_recipients 
FOR SELECT 
USING (true);

-- Allow anyone to insert (no auth required for this fun app)
CREATE POLICY "Anyone can add coffee recipients" 
ON public.coffee_recipients 
FOR INSERT 
WITH CHECK (true);

-- Enable realtime for the table
ALTER PUBLICATION supabase_realtime ADD TABLE public.coffee_recipients;