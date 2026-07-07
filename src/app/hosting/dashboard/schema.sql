-- SQL Schema for Hosting Client Dashboard: user_servers table
-- Run this in your Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS user_servers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL, -- Maps to profiles.discord_id or session id
  name TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  status TEXT DEFAULT 'running' CHECK (status IN ('running', 'stopped', 'restarting')),
  plan_type TEXT DEFAULT 'vps' CHECK (plan_type IN ('bot', 'vps')),
  plan_name TEXT NOT NULL,
  cpu_cores INT NOT NULL,
  ram_mb INT NOT NULL,
  storage_gb INT NOT NULL,
  bandwidth_tb NUMERIC(10, 2) DEFAULT 1.0,
  bandwidth_used NUMERIC(10, 2) DEFAULT 0.0,
  os_distro TEXT NOT NULL,
  ssh_key TEXT,
  root_password TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE user_servers ENABLE ROW LEVEL SECURITY;

-- Drop policy if it exists
DROP POLICY IF EXISTS "Users can view and manage their own servers" ON user_servers;

-- Create policy for users to manage their own servers
CREATE POLICY "Users can view and manage their own servers"
  ON user_servers
  FOR ALL
  USING (
    user_id = auth.uid()::text 
    OR 
    user_id = current_setting('request.jwt.claims', true)::json->>'sub'
  );

-- Index for faster queries on user_id
CREATE INDEX IF NOT EXISTS idx_user_servers_user_id ON user_servers(user_id);
