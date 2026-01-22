-- Connect Bloom: Pulse connections between paired users
CREATE TABLE public.pulse_connections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL,
  receiver_id UUID NOT NULL,
  connection_name TEXT, -- "Mom", "Best Friend", etc.
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (sender_id, receiver_id)
);

-- Enable RLS
ALTER TABLE public.pulse_connections ENABLE ROW LEVEL SECURITY;

-- Users can view connections they're part of
CREATE POLICY "Users can view own connections"
ON public.pulse_connections FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Users can create connections
CREATE POLICY "Users can create connections"
ON public.pulse_connections FOR INSERT
WITH CHECK (auth.uid() = sender_id);

-- Senders can update their connections
CREATE POLICY "Senders can update connections"
ON public.pulse_connections FOR UPDATE
USING (auth.uid() = sender_id);

-- Senders can delete connections
CREATE POLICY "Senders can delete connections"
ON public.pulse_connections FOR DELETE
USING (auth.uid() = sender_id);

-- Pulse messages (real-time pulses sent between paired users)
CREATE TABLE public.pulses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID NOT NULL REFERENCES public.pulse_connections(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  pulse_type TEXT NOT NULL DEFAULT 'thinking_of_you', -- thinking_of_you, encouragement, celebration, support
  intensity INTEGER NOT NULL DEFAULT 1 CHECK (intensity BETWEEN 1 AND 5),
  message TEXT, -- Optional short message
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pulses ENABLE ROW LEVEL SECURITY;

-- Users can view pulses for their connections
CREATE POLICY "Users can view their pulses"
ON public.pulses FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.pulse_connections 
    WHERE id = connection_id 
    AND (sender_id = auth.uid() OR receiver_id = auth.uid())
  )
);

-- Users can send pulses on their connections
CREATE POLICY "Users can send pulses"
ON public.pulses FOR INSERT
WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM public.pulse_connections 
    WHERE id = connection_id 
    AND (sender_id = auth.uid() OR receiver_id = auth.uid())
  )
);

-- Users can mark pulses as read
CREATE POLICY "Users can update pulses"
ON public.pulses FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.pulse_connections 
    WHERE id = connection_id 
    AND receiver_id = auth.uid()
  )
);

-- Enable realtime for pulses
ALTER PUBLICATION supabase_realtime ADD TABLE public.pulses;

-- Wearable products table
CREATE TABLE public.wearable_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('lite', 'core', 'pro')),
  price_cents INTEGER NOT NULL,
  description TEXT,
  features JSONB NOT NULL DEFAULT '[]',
  image_url TEXT,
  is_available BOOLEAN NOT NULL DEFAULT true,
  stock_count INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.wearable_products ENABLE ROW LEVEL SECURITY;

-- Anyone can view products
CREATE POLICY "Products are viewable by everyone"
ON public.wearable_products FOR SELECT
USING (true);

-- Only admins can manage products
CREATE POLICY "Admins can manage products"
ON public.wearable_products FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  product_id UUID NOT NULL REFERENCES public.wearable_products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  shipping_address JSONB,
  payment_intent_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Users can view own orders
CREATE POLICY "Users can view own orders"
ON public.orders FOR SELECT
USING (auth.uid() = user_id);

-- Users can create orders
CREATE POLICY "Users can create orders"
ON public.orders FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update own orders
CREATE POLICY "Users can update own orders"
ON public.orders FOR UPDATE
USING (auth.uid() = user_id);

-- Admins can manage all orders
CREATE POLICY "Admins can manage orders"
ON public.orders FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Insert default wearable products
INSERT INTO public.wearable_products (name, tier, price_cents, description, features, is_available) VALUES
('Connect™ Lite', 'lite', 4900, 'Basic pulse connection for everyday moments', '["Basic pulse connection", "LED light feedback", "7-day battery", "Water resistant"]', true),
('Connect™ Core', 'core', 9900, 'Full emotional connection experience', '["Full pulse & vibration", "Heart rate aware", "14-day battery", "Multi-person pairing", "Customizable patterns"]', true),
('Connect™ Pro', 'pro', 14900, 'Premium connection with advanced wellness', '["All Core features", "Advanced wellness tracking", "Safety alerts", "Premium materials", "Priority support", "Extended warranty"]', true);

-- Update timestamp trigger for new tables
CREATE TRIGGER update_pulse_connections_updated_at
BEFORE UPDATE ON public.pulse_connections
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wearable_products_updated_at
BEFORE UPDATE ON public.wearable_products
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();