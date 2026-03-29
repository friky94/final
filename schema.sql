-- ============================================================
-- schema.sql — Base de données Supabase pour Calendrier Admin IA
-- 
-- INSTRUCTIONS :
-- 1. Aller sur https://supabase.com → votre projet
-- 2. Ouvrir l'éditeur SQL (icône dans la sidebar)
-- 3. Coller ce fichier entier
-- 4. Cliquer "Run"
-- 
-- Coût : GRATUIT (free tier Supabase)
-- ============================================================

-- Table principale : stockage des données utilisateur
-- Stocke notes, alarmes et préférences en JSONB
CREATE TABLE IF NOT EXISTS user_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    data_type TEXT NOT NULL CHECK (data_type IN ('notes', 'alarms', 'preferences', 'custom_links')),
    data JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    -- Un seul enregistrement par type par utilisateur
    UNIQUE(user_id, data_type)
);

-- Index pour requêtes rapides
CREATE INDEX IF NOT EXISTS idx_user_data_user_id ON user_data(user_id);
CREATE INDEX IF NOT EXISTS idx_user_data_type ON user_data(user_id, data_type);

-- ============================================================
-- Sécurité RLS (Row Level Security)
-- Chaque utilisateur ne voit QUE ses propres données
-- ============================================================

ALTER TABLE user_data ENABLE ROW LEVEL SECURITY;

-- Politique : lecture de ses propres données uniquement
CREATE POLICY "Users can read own data" ON user_data
    FOR SELECT
    USING (auth.uid() = user_id);

-- Politique : insertion de ses propres données uniquement
CREATE POLICY "Users can insert own data" ON user_data
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Politique : mise à jour de ses propres données uniquement
CREATE POLICY "Users can update own data" ON user_data
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Politique : suppression de ses propres données uniquement
CREATE POLICY "Users can delete own data" ON user_data
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================
-- Table optionnelle : feedback utilisateur
-- Pour collecter les retours et améliorer le produit
-- ============================================================

CREATE TABLE IF NOT EXISTS feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    message TEXT NOT NULL,
    category TEXT DEFAULT 'general' CHECK (category IN ('bug', 'feature', 'general', 'data')),
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Tout utilisateur connecté peut soumettre un feedback
CREATE POLICY "Users can insert feedback" ON feedback
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Les utilisateurs ne peuvent lire que leurs propres feedbacks
CREATE POLICY "Users can read own feedback" ON feedback
    FOR SELECT
    USING (auth.uid() = user_id);

-- ============================================================
-- Fonction : mise à jour automatique du champ updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_data_updated_at
    BEFORE UPDATE ON user_data
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
