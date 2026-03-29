// ============================================================
// supabase-auth.js — Authentification gratuite avec Supabase
// Free tier : 50 000 utilisateurs, 500 MB de base de données
// 
// SETUP REQUIS (5 minutes) :
// 1. Créer un compte gratuit sur https://supabase.com
// 2. Créer un nouveau projet
// 3. Remplacer SUPABASE_URL et SUPABASE_ANON_KEY ci-dessous
// 4. Exécuter le SQL de schema.sql dans l'éditeur SQL Supabase
// 5. Ajouter ce script dans index.html :
//    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
//    <script src="supabase-auth.js"></script>
// ============================================================

const SUPABASE_URL = 'https://VOTRE-PROJET.supabase.co';     // ← Remplacer
const SUPABASE_ANON_KEY = 'VOTRE-CLE-ANON-PUBLIQUE';         // ← Remplacer

// Initialisation
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

window.CalAdminAuth = (function () {
  'use strict';

  let currentUser = null;

  return {
    // ---- État ----
    getUser() {
      return currentUser;
    },

    isLoggedIn() {
      return currentUser !== null;
    },

    // ---- Inscription par email ----
    async signUp(email, password) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw new Error(error.message);
      return data;
    },

    // ---- Connexion par email ----
    async signIn(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw new Error(error.message);
      currentUser = data.user;
      return data;
    },

    // ---- Connexion Google (SSO gratuit) ----
    async signInWithGoogle() {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/calendrier-admin/',
        },
      });
      if (error) throw new Error(error.message);
      return data;
    },

    // ---- Déconnexion ----
    async signOut() {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
      currentUser = null;
    },

    // ---- Récupérer la session active ----
    async getSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw new Error(error.message);
      if (data.session) {
        currentUser = data.session.user;
      }
      return data.session;
    },

    // ---- Écouter les changements d'auth ----
    onAuthChange(callback) {
      supabase.auth.onAuthStateChange((event, session) => {
        currentUser = session?.user || null;
        callback(event, session, currentUser);
      });
    },

    // ---- Mot de passe oublié ----
    async resetPassword(email) {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/calendrier-admin/',
      });
      if (error) throw new Error(error.message);
      return data;
    },
  };
})();

// ============================================================
// Synchronisation des données (notes, alarmes, préférences)
// ============================================================

window.CalAdminSync = (function () {
  'use strict';

  return {
    // ---- Sauvegarder les notes dans Supabase ----
    async saveNotes(notes) {
      const user = CalAdminAuth.getUser();
      if (!user) {
        // Fallback localStorage si pas connecté
        localStorage.setItem('caladmin-notes', JSON.stringify(notes));
        return;
      }

      const { error } = await supabase
        .from('user_data')
        .upsert(
          {
            user_id: user.id,
            data_type: 'notes',
            data: notes,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,data_type' }
        );

      if (error) {
        console.error('[Sync] Erreur sauvegarde notes:', error);
        // Fallback localStorage
        localStorage.setItem('caladmin-notes', JSON.stringify(notes));
      }
    },

    // ---- Charger les notes depuis Supabase ----
    async loadNotes() {
      const user = CalAdminAuth.getUser();
      if (!user) {
        const local = localStorage.getItem('caladmin-notes');
        return local ? JSON.parse(local) : [];
      }

      const { data, error } = await supabase
        .from('user_data')
        .select('data')
        .eq('user_id', user.id)
        .eq('data_type', 'notes')
        .single();

      if (error || !data) {
        // Tenter de récupérer depuis localStorage et migrer
        const local = localStorage.getItem('caladmin-notes');
        if (local) {
          const notes = JSON.parse(local);
          await this.saveNotes(notes); // Migrer vers cloud
          return notes;
        }
        return [];
      }

      return data.data;
    },

    // ---- Sauvegarder les alarmes ----
    async saveAlarms(alarms) {
      const user = CalAdminAuth.getUser();
      if (!user) {
        localStorage.setItem('caladmin-alarms', JSON.stringify(alarms));
        return;
      }

      const { error } = await supabase
        .from('user_data')
        .upsert(
          {
            user_id: user.id,
            data_type: 'alarms',
            data: alarms,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,data_type' }
        );

      if (error) {
        localStorage.setItem('caladmin-alarms', JSON.stringify(alarms));
      }
    },

    // ---- Charger les alarmes ----
    async loadAlarms() {
      const user = CalAdminAuth.getUser();
      if (!user) {
        const local = localStorage.getItem('caladmin-alarms');
        return local ? JSON.parse(local) : [];
      }

      const { data, error } = await supabase
        .from('user_data')
        .select('data')
        .eq('user_id', user.id)
        .eq('data_type', 'alarms')
        .single();

      if (error || !data) {
        const local = localStorage.getItem('caladmin-alarms');
        if (local) {
          const alarms = JSON.parse(local);
          await this.saveAlarms(alarms);
          return alarms;
        }
        return [];
      }

      return data.data;
    },

    // ---- Sauvegarder les préférences ----
    async savePreferences(prefs) {
      const user = CalAdminAuth.getUser();
      if (!user) {
        localStorage.setItem('caladmin-prefs', JSON.stringify(prefs));
        return;
      }

      const { error } = await supabase
        .from('user_data')
        .upsert(
          {
            user_id: user.id,
            data_type: 'preferences',
            data: prefs,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,data_type' }
        );

      if (error) {
        localStorage.setItem('caladmin-prefs', JSON.stringify(prefs));
      }
    },

    // ---- Migrer toutes les données localStorage → Cloud ----
    async migrateLocalToCloud() {
      const user = CalAdminAuth.getUser();
      if (!user) return;

      console.log('[Sync] Migration localStorage → Cloud...');

      const notes = localStorage.getItem('caladmin-notes');
      if (notes) await this.saveNotes(JSON.parse(notes));

      const alarms = localStorage.getItem('caladmin-alarms');
      if (alarms) await this.saveAlarms(JSON.parse(alarms));

      const prefs = localStorage.getItem('caladmin-prefs');
      if (prefs) await this.savePreferences(JSON.parse(prefs));

      console.log('[Sync] Migration terminée');
    },
  };
})();
