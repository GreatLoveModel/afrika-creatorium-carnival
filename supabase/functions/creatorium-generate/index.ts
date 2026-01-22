import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.90.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { type, prompt, theme, style, remixStyle, originalUrl, parameters, generationId } = await req.json();

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let systemPrompt = "";
    let userPrompt = "";

    switch (type) {
      case "music":
        systemPrompt = `You are an AI music producer for Afrika Creatorium Carnival. Generate a detailed music production plan including:
- Genre and style description
- Tempo (BPM)
- Key signature
- Instrumentation
- Song structure (intro, verse, chorus, bridge, outro)
- Mood and energy levels
- Production notes
- Sample lyrics if applicable

Output as JSON with fields: genre, tempo, key, instruments, structure, mood, productionNotes, sampleLyrics`;
        userPrompt = `Create a music demo concept for: ${prompt}. ${parameters?.genre ? `Genre: ${parameters.genre}.` : ''} ${parameters?.mood ? `Mood: ${parameters.mood}.` : ''}`;
        break;

      case "remix":
        systemPrompt = `You are an AI remix artist. Create a remix concept that transforms the original track into a new style while maintaining its essence. Include:
- Remix style and approach
- Key changes or tempo modifications
- New elements to add
- Elements to remove or reduce
- Production techniques
- Drop/climax modifications

Output as JSON with fields: remixApproach, tempoChange, keyChange, newElements, removedElements, productionTechniques, dropConcept`;
        userPrompt = `Create a ${remixStyle} remix concept for the track at ${originalUrl}. Transform it while keeping the core melody.`;
        break;

      case "lyrics":
        systemPrompt = `You are a lyricist for Afrika Creatorium Carnival. Write original song lyrics that capture African soul and carnival energy. Include:
- Verses (2-3)
- Chorus
- Bridge
- Suggested melody notes
- Emotional journey

Output as JSON with fields: verses, chorus, bridge, melodyNotes, emotionalJourney, title`;
        userPrompt = `Write ${style} lyrics about: ${theme}. Make it resonate with African diaspora experiences and carnival celebration spirit.`;
        break;

      case "collab_match":
        // Fetch user's collaboration profile and potential matches
        const { data: userProfile } = await supabase
          .from("collaboration_profiles")
          .select("*")
          .eq("user_id", user.id)
          .single();

        if (!userProfile) {
          return new Response(JSON.stringify({ error: "Create a collaboration profile first" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // Get other profiles
        const { data: otherProfiles } = await supabase
          .from("collaboration_profiles")
          .select("*")
          .neq("user_id", user.id)
          .eq("availability", "open")
          .limit(20);

        if (!otherProfiles || otherProfiles.length === 0) {
          return new Response(JSON.stringify({ matches: [] }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        systemPrompt = `You are an AI collaboration matchmaker for musicians. Analyze profiles and score compatibility based on:
- Complementary skills (producer + vocalist, etc.)
- Overlapping genres
- Compatible instruments
- What they're looking for
- Portfolio quality indicators

For each potential match, provide a score (0-100) and a brief reason why they'd work well together.

Output as JSON array: [{ userId, score, reason }]`;

        userPrompt = `User profile: ${JSON.stringify(userProfile)}

Potential collaborators: ${JSON.stringify(otherProfiles)}

Find the best matches for this user.`;
        break;

      default:
        throw new Error("Invalid generation type");
    }

    // Call Lovable AI
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error("AI generation failed");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    // Parse JSON from response
    let resultData;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      resultData = jsonMatch ? JSON.parse(jsonMatch[0]) : { raw: content };
    } catch {
      resultData = { raw: content };
    }

    // Update generation record if provided
    if (generationId && type !== "collab_match") {
      await supabase
        .from("ai_generations")
        .update({
          status: "completed",
          result_data: resultData,
        })
        .eq("id", generationId);
    }

    // Handle collaboration matches
    if (type === "collab_match" && Array.isArray(resultData)) {
      for (const match of resultData) {
        await supabase.from("collaboration_matches").upsert({
          user_a_id: user.id,
          user_b_id: match.userId,
          match_score: match.score,
          ai_reason: match.reason,
        }, { onConflict: "user_a_id,user_b_id" });
      }
    }

    return new Response(JSON.stringify({ success: true, data: resultData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Creatorium error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
