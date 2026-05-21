-- =====================================================
-- Supabase SQL Setup
-- Conservation des Forêts de Mostaganem
-- Evaluation des stagiaires
-- =====================================================

-- 1. Créer la table
CREATE TABLE evaluations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  c1 INT NOT NULL CHECK (c1 >= 1 AND c1 <= 4),
  c2 INT NOT NULL CHECK (c2 >= 1 AND c2 <= 4),
  c3 INT NOT NULL CHECK (c3 >= 1 AND c3 <= 4),
  c4 INT NOT NULL CHECK (c4 >= 1 AND c4 <= 4),
  c5 INT NOT NULL CHECK (c5 >= 1 AND c5 <= 4),
  c6 INT NOT NULL CHECK (c6 >= 1 AND c6 <= 4),
  c7 INT NOT NULL CHECK (c7 >= 1 AND c7 <= 4),
  c8 INT NOT NULL CHECK (c8 >= 1 AND c8 <= 4),
  c9 INT NOT NULL CHECK (c9 >= 1 AND c9 <= 4),
  c10 INT NOT NULL CHECK (c10 >= 1 AND c10 <= 4),
  c11 INT NOT NULL CHECK (c11 >= 1 AND c11 <= 4),
  c12 INT NOT NULL CHECK (c12 >= 1 AND c12 <= 4),

  recommend TEXT NOT NULL CHECK (recommend IN ('yes', 'no')),
  remarks TEXT DEFAULT '',
  lang TEXT NOT NULL DEFAULT 'fr'
);

-- 2. Activer Row Level Security
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;

-- 3. Permettre à tout le monde d'insérer (formulaire public)
CREATE POLICY "allow_public_insert" ON evaluations
  FOR INSERT
  WITH CHECK (true);

-- 4. Permettre aux utilisateurs authentifiés de lire (dashboard)
CREATE POLICY "allow_auth_select" ON evaluations
  FOR SELECT
  TO authenticated
  USING (true);

-- 5. Permettre aux utilisateurs authentifiés de supprimer
CREATE POLICY "allow_auth_delete" ON evaluations
  FOR DELETE
  TO authenticated
  USING (true);
