# Pokémon Goal Arena — MVP

Browser-based 3D arcade football prototype built with React, Vite, React Three Fiber and Supabase Realtime.

## Current MVP
- 3D stadium and arcade football prototype
- Six selectable Pokémon-themed characters with different stats
- Keyboard controls (WASD, Space, Shift, E)
- Touch controls on mobile
- Three-minute match timer and goal counter
- Supabase Realtime room connection scaffold (requires project credentials)

> Character visuals in this prototype are stylized emoji-based stand-ins. Replace them with licensed/original 3D assets before public commercial release. Pokémon is a trademark of its respective owner; this fan prototype is not affiliated with or endorsed by Nintendo, Game Freak or The Pokémon Company.

## Run locally
```bash
npm install
npm run dev
```

## Supabase online rooms
1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Enable Realtime for broadcast channels in the Supabase project.
5. Restart `npm run dev`.

Never put a Supabase service-role key in frontend environment variables.

## Deploy to Vercel
Import the GitHub repository into Vercel, set the two `VITE_SUPABASE_*` environment variables, then deploy. `vercel.json` provides SPA routing. Production deployments are triggered by pushes to the `main` branch.

## Known MVP limitations
- Current bot and ball interactions are local arcade logic; full server-authoritative physics and robust anti-cheat are not implemented yet.
- Realtime room channel is wired as a starting point; a production-ready authoritative simulation, matchmaking presence/seat reservation, reconnect recovery and score validation are next milestones.
- Online room creation requires Supabase environment variables.
- The current prototype is an early playable foundation, not the complete production multiplayer game.