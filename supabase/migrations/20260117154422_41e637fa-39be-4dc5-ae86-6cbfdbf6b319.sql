-- Payment Wallet System
CREATE TABLE public.wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  balance_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  crypto_balance JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.wallet_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'purchase', 'refund', 'transfer')),
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  crypto_type TEXT,
  crypto_amount NUMERIC,
  description TEXT,
  reference_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Bloom Invites System
CREATE TABLE public.bloom_invites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL,
  recipient_email TEXT,
  invite_code TEXT NOT NULL UNIQUE DEFAULT substring(md5(random()::text), 1, 12),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'cancelled')),
  connection_name TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '7 days'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Live Events System
CREATE TABLE public.live_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  creator_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'ended')),
  scheduled_at TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  broadcast_url TEXT,
  crowd_pulse_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.event_votes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.live_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  demo_id UUID REFERENCES public.creator_demos(id),
  vote_type TEXT NOT NULL DEFAULT 'support',
  intensity INTEGER NOT NULL DEFAULT 1 CHECK (intensity BETWEEN 1 AND 5),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id, demo_id)
);

CREATE TABLE public.crowd_pulses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.live_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  pulse_type TEXT NOT NULL CHECK (pulse_type IN ('energy', 'love', 'fire', 'wave')),
  intensity INTEGER NOT NULL DEFAULT 1 CHECK (intensity BETWEEN 1 AND 5),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Creatorium AI System
CREATE TABLE public.ai_generations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('music', 'remix', 'lyrics', 'collab_match')),
  prompt TEXT NOT NULL,
  parameters JSONB NOT NULL DEFAULT '{}',
  result_url TEXT,
  result_data JSONB,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  credits_used INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.collaboration_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  genres TEXT[] NOT NULL DEFAULT '{}',
  instruments TEXT[] NOT NULL DEFAULT '{}',
  skills TEXT[] NOT NULL DEFAULT '{}',
  bio TEXT,
  looking_for TEXT[] NOT NULL DEFAULT '{}',
  availability TEXT NOT NULL DEFAULT 'open' CHECK (availability IN ('open', 'busy', 'closed')),
  portfolio_urls TEXT[] NOT NULL DEFAULT '{}',
  match_score NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.collaboration_matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_a_id UUID NOT NULL,
  user_b_id UUID NOT NULL,
  match_score NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
  ai_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_a_id, user_b_id)
);

-- Enable RLS
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bloom_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crowd_pulses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_matches ENABLE ROW LEVEL SECURITY;

-- Wallet Policies
CREATE POLICY "Users can view own wallet" ON public.wallets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own wallet" ON public.wallets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own wallet" ON public.wallets FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own transactions" ON public.wallet_transactions FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.wallets WHERE wallets.id = wallet_transactions.wallet_id AND wallets.user_id = auth.uid())
);
CREATE POLICY "Users can create transactions" ON public.wallet_transactions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.wallets WHERE wallets.id = wallet_transactions.wallet_id AND wallets.user_id = auth.uid())
);

-- Bloom Invite Policies
CREATE POLICY "Users can view own invites" ON public.bloom_invites FOR SELECT USING (auth.uid() = sender_id);
CREATE POLICY "Users can create invites" ON public.bloom_invites FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update own invites" ON public.bloom_invites FOR UPDATE USING (auth.uid() = sender_id);
CREATE POLICY "Anyone can view invite by code" ON public.bloom_invites FOR SELECT USING (true);

-- Live Event Policies
CREATE POLICY "Events are viewable by everyone" ON public.live_events FOR SELECT USING (true);
CREATE POLICY "Creators can create events" ON public.live_events FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Creators can update own events" ON public.live_events FOR UPDATE USING (auth.uid() = creator_id);

CREATE POLICY "Event votes viewable by everyone" ON public.event_votes FOR SELECT USING (true);
CREATE POLICY "Users can vote" ON public.event_votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own votes" ON public.event_votes FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Crowd pulses viewable by everyone" ON public.crowd_pulses FOR SELECT USING (true);
CREATE POLICY "Users can send pulses" ON public.crowd_pulses FOR INSERT WITH CHECK (auth.uid() = user_id);

-- AI Generation Policies
CREATE POLICY "Users can view own generations" ON public.ai_generations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create generations" ON public.ai_generations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own generations" ON public.ai_generations FOR UPDATE USING (auth.uid() = user_id);

-- Collaboration Policies
CREATE POLICY "Collab profiles viewable by everyone" ON public.collaboration_profiles FOR SELECT USING (true);
CREATE POLICY "Users can create own collab profile" ON public.collaboration_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own collab profile" ON public.collaboration_profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own matches" ON public.collaboration_matches FOR SELECT USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);
CREATE POLICY "System can create matches" ON public.collaboration_matches FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own matches" ON public.collaboration_matches FOR UPDATE USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- Triggers for updated_at
CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON public.wallets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_live_events_updated_at BEFORE UPDATE ON public.live_events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_collaboration_profiles_updated_at BEFORE UPDATE ON public.collaboration_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for live features
ALTER PUBLICATION supabase_realtime ADD TABLE public.event_votes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.crowd_pulses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_events;