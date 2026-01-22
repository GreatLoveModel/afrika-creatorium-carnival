
-- Create app roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user', 'creator', 'fan');

-- Create user profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  country TEXT,
  discipline TEXT,
  is_creator BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create user roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, role)
);

-- Create creator demos table
CREATE TABLE public.creator_demos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  demo_url TEXT,
  thumbnail_url TEXT,
  genre TEXT,
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'in_voting', 'selected', 'live', 'archived')),
  vote_count INTEGER DEFAULT 0,
  weighted_score NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create votes table with anti-fraud tracking
CREATE TABLE public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  demo_id UUID REFERENCES public.creator_demos(id) ON DELETE CASCADE NOT NULL,
  vote_type TEXT DEFAULT 'support' CHECK (vote_type IN ('support', 'direction', 'collaboration')),
  weight NUMERIC(3,2) DEFAULT 1.0,
  ip_hash TEXT,
  device_fingerprint TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, demo_id)
);

-- Create vote rate limiting table
CREATE TABLE public.vote_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  votes_today INTEGER DEFAULT 0,
  votes_this_hour INTEGER DEFAULT 0,
  last_vote_at TIMESTAMP WITH TIME ZONE,
  hour_reset_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  day_reset_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_flagged BOOLEAN DEFAULT false,
  flag_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id)
);

-- Create user engagement scores for vote weighting
CREATE TABLE public.user_engagement (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  demos_watched INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  comments_made INTEGER DEFAULT 0,
  shares_made INTEGER DEFAULT 0,
  engagement_score NUMERIC(5,2) DEFAULT 1.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_demos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vote_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_engagement ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Profile policies
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Creator demos policies
CREATE POLICY "Demos are viewable by everyone" ON public.creator_demos FOR SELECT USING (true);
CREATE POLICY "Creators can insert own demos" ON public.creator_demos FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Creators can update own demos" ON public.creator_demos FOR UPDATE USING (auth.uid() = creator_id);
CREATE POLICY "Creators can delete own demos" ON public.creator_demos FOR DELETE USING (auth.uid() = creator_id);

-- Votes policies
CREATE POLICY "Users can view all votes" ON public.votes FOR SELECT USING (true);
CREATE POLICY "Users can insert own votes" ON public.votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own votes" ON public.votes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own votes" ON public.votes FOR DELETE USING (auth.uid() = user_id);

-- Rate limits policies
CREATE POLICY "Users can view own rate limits" ON public.vote_rate_limits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own rate limits" ON public.vote_rate_limits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own rate limits" ON public.vote_rate_limits FOR UPDATE USING (auth.uid() = user_id);

-- Engagement policies
CREATE POLICY "Users can view own engagement" ON public.user_engagement FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own engagement" ON public.user_engagement FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own engagement" ON public.user_engagement FOR UPDATE USING (auth.uid() = user_id);

-- Function to update vote counts on demos
CREATE OR REPLACE FUNCTION public.update_demo_vote_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.creator_demos 
    SET vote_count = vote_count + 1,
        weighted_score = weighted_score + NEW.weight,
        updated_at = now()
    WHERE id = NEW.demo_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.creator_demos 
    SET vote_count = vote_count - 1,
        weighted_score = weighted_score - OLD.weight,
        updated_at = now()
    WHERE id = OLD.demo_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- Trigger for vote count updates
CREATE TRIGGER on_vote_change
AFTER INSERT OR DELETE ON public.votes
FOR EACH ROW EXECUTE FUNCTION public.update_demo_vote_count();

-- Function to check and update rate limits
CREATE OR REPLACE FUNCTION public.check_vote_rate_limit(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rate_record RECORD;
  max_votes_per_hour INTEGER := 20;
  max_votes_per_day INTEGER := 100;
BEGIN
  SELECT * INTO rate_record FROM public.vote_rate_limits WHERE user_id = _user_id;
  
  IF NOT FOUND THEN
    INSERT INTO public.vote_rate_limits (user_id, votes_today, votes_this_hour, last_vote_at, hour_reset_at, day_reset_at)
    VALUES (_user_id, 1, 1, now(), now() + interval '1 hour', now() + interval '1 day');
    RETURN true;
  END IF;
  
  -- Reset hourly counter if needed
  IF now() >= rate_record.hour_reset_at THEN
    UPDATE public.vote_rate_limits 
    SET votes_this_hour = 0, hour_reset_at = now() + interval '1 hour'
    WHERE user_id = _user_id;
    rate_record.votes_this_hour := 0;
  END IF;
  
  -- Reset daily counter if needed
  IF now() >= rate_record.day_reset_at THEN
    UPDATE public.vote_rate_limits 
    SET votes_today = 0, day_reset_at = now() + interval '1 day'
    WHERE user_id = _user_id;
    rate_record.votes_today := 0;
  END IF;
  
  -- Check limits
  IF rate_record.votes_this_hour >= max_votes_per_hour OR rate_record.votes_today >= max_votes_per_day THEN
    RETURN false;
  END IF;
  
  -- Update counters
  UPDATE public.vote_rate_limits 
  SET votes_this_hour = votes_this_hour + 1,
      votes_today = votes_today + 1,
      last_vote_at = now()
  WHERE user_id = _user_id;
  
  RETURN true;
END;
$$;

-- Function to calculate vote weight based on engagement
CREATE OR REPLACE FUNCTION public.calculate_vote_weight(_user_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  eng_score NUMERIC;
BEGIN
  SELECT engagement_score INTO eng_score FROM public.user_engagement WHERE user_id = _user_id;
  
  IF NOT FOUND THEN
    RETURN 1.0;
  END IF;
  
  -- Weight between 0.5 and 2.0 based on engagement
  RETURN GREATEST(0.5, LEAST(2.0, eng_score));
END;
$$;

-- Function to update engagement score
CREATE OR REPLACE FUNCTION public.update_engagement_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.engagement_score := GREATEST(0.5, LEAST(2.0, 
    1.0 + (NEW.demos_watched * 0.01) + (NEW.comments_made * 0.05) + (NEW.shares_made * 0.1) + (NEW.time_spent_seconds * 0.0001)
  ));
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_engagement_update
BEFORE UPDATE ON public.user_engagement
FOR EACH ROW EXECUTE FUNCTION public.update_engagement_score();

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_demos_updated_at BEFORE UPDATE ON public.creator_demos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name');
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  INSERT INTO public.user_engagement (user_id)
  VALUES (NEW.id);
  
  INSERT INTO public.vote_rate_limits (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable realtime for votes and demos
ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_demos;
ALTER PUBLICATION supabase_realtime ADD TABLE public.votes;

-- Storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('creator-demos', 'creator-demos', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('wearable-products', 'wearable-products', true);

-- Storage policies for avatars (public read, owner write)
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own avatar" ON storage.objects FOR DELETE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for creator demos (authenticated read, creator write)
CREATE POLICY "Authenticated can view demos" ON storage.objects FOR SELECT USING (bucket_id = 'creator-demos' AND auth.role() = 'authenticated');
CREATE POLICY "Creators can upload demos" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'creator-demos' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Creators can update demos" ON storage.objects FOR UPDATE USING (bucket_id = 'creator-demos' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Creators can delete demos" ON storage.objects FOR DELETE USING (bucket_id = 'creator-demos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for wearable products (public read, admin write)
CREATE POLICY "Wearable images are public" ON storage.objects FOR SELECT USING (bucket_id = 'wearable-products');
