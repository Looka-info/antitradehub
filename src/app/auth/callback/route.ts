import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in search params, use it as the redirection URL
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Automatic Discord Guild Join Logic
      if (data?.session?.provider_token) {
        const identity = data.session.user.identities?.find(i => i.provider === 'discord');
        const discordUserId = identity?.id || data.session.user.user_metadata?.provider_id;
        
        const botToken = process.env.DISCORD_BOT_TOKEN;
        const guildId = process.env.DISCORD_GUILD_ID;

        if (botToken && guildId && discordUserId) {
          try {
            await fetch(`https://discord.com/api/v10/guilds/${guildId}/members/${discordUserId}`, {
              method: 'PUT',
              headers: {
                'Authorization': `Bot ${botToken}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                access_token: data.session.provider_token
              })
            });
          } catch (e) {
            console.error('Failed to add user to Discord server:', e);
          }
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
