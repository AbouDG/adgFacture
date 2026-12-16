# IziFacture — Contexte & Guide Projet (`GEMINI.md`)

## 1. Ce que l'application fait

**IziFacture** est une application SaaS de facturation en **FCFA (zone UEMOA)** conçue pour les entrepreneurs d'Afrique de l'Ouest (Sénégal, Côte d'Ivoire, Mali, etc.).
Elle permet de créer des factures avec **aperçu imprimable en direct**, gérer un répertoire de clients, suivre les encaissements (**Wave Business**, **Orange Money**, virement bancaire, espèces), gérer deux types de règlement (*Payée totalement* ou *Avec reste à payer*), télécharger les factures en **PDF** et personnaliser les paramètres de l'entreprise.

Dans sa phase actuelle, l'application est **100 % full-stack avec Supabase** (PostgreSQL, Auth, Storage `logos`, RLS et Server Actions Next.js) : les profils, entreprises, clients, factures, lignes de facturation et paiements sont persistés en base de données, tout en conservant le fournisseur React `MockStoreProvider` / `useMockStore` hydraté côté serveur (`fetchInitialAppData`) pour alimenter l'interface.

---

## 2. Fonctionnalités implémentées

### Layout & Navigation (`AppShell`)
- **TopBar sombre (`#1F1F1F`)** : logo IziFacture, barre de recherche rapide (`⌘ K`), cloche de notifications avec pastille animée et menu déroulant, profil utilisateur connecté aux paramètres du compte.
- **Sidebar Desktop (`DesktopSideRail`)** : pilule flottante sombre dépliée par défaut (`216px`) affichant icônes et libellés (*Tableau de bord*, *Factures*, *Clients*, *Produits*, *Paiements*, *Paramètres*), bouton de bascule plier/déplier vers le mode icônes (`54px`) mémorisé dans `localStorage` (`izifacture.sidebar.collapsed`), et bouton d'action rapide orange *Nouvelle facture*.
- **Mobile (`< lg`)** : bouton hamburger dans la TopBar ouvrant le tiroir latéral sombre (`MobileSidebar`).

### Dashboard (`/dashboard` et redirection depuis `/`)
- Bandeau d'alerte pêche pour les factures en retard avec lien vers `/invoices?status=overdue`.
- **4 cartes KPI (`StatCard`)** en FCFA : *Montant facturé*, *Montant encaissé*, *En attente*, *Montant en retard*.
- **Graphique CA mensuel (`RevenueChart`)** : comparatif *Facturé* vs *Encaissé* avec bascule `6 mois` / `12 mois`.
- **Bloc relances & canaux (`OverdueList`)** : liste prioritaire des factures échues (`+N j`) et répartition des modes d'encaissement (*Wave Business*, *Orange Money*, *Virement bancaire*, *Espèces*).
- **Tableau des dernières factures (`RecentInvoices`)** : filtres par statut, recherche instantanée, affichage du `Reste : … FCFA`, badge *Partiel*, et téléchargement PDF sur les factures payées ou partiellement payées.

### Factures (`/invoices`, `/invoices/new`, `/invoices/[id]`, `/invoices/[id]/edit`)
- **Création & Édition (`/invoices/new`, `/invoices/[id]/edit`)** :
  - Mise en page en **2 colonnes** : formulaire à gauche et **aperçu imprimable en direct** (`InvoiceDocument`) à droite (onglets sur mobile).
  - Sélection du client, date d'émission (aujourd'hui par défaut), date d'échéance (raccourcis `+15 j`, `+30 j`, `+45 j`), objet/projet.
  - Champs *Numéro de facture*, *Devise* et *TVA* retirés : calculs **sans TVA** (`Sous-total − Remise = Total`) arrondis à l'entier en FCFA.
  - Lignes de facture dynamiques (description, quantité, prix unitaire, total calculé automatiquement, ajouter/supprimer une ligne).
  - **2 modes de règlement distincts** :
    1. **Payée totalement** : statut `paid`, reste à payer `0 FCFA`, numéro séquentiel attribué (`FAC-2026-XXXX` ou préfixe configuré) et **facture verrouillée** contre toute modification.
    2. **Avec reste à payer** : champ *Somme du reste à payer (FCFA)* (avec raccourcis `25 %`, `50 %`, `100 %`), calcul automatique de l'acompte déjà payé, statut `sent` + badge *Partiel* si acompte > 0.
  - Boutons *Imprimer* (`window.print()` avec styles `@media print`), *Sauvegarder comme brouillon* et *Valider*.
- **Liste des factures (`/invoices`)** :
  - Filtres par statut (*Toutes*, *Brouillons*, *Envoyées*, *Payées*, *En retard* + support `?status=overdue`), recherche par client/numéro/objet, tableau zébré desktop et cartes mobiles.
  - Affichage du `Reste : … FCFA` pour les factures non soldées, icône cadenas vert sur les factures payées (édition bloquée), et bouton **Télécharger PDF** pour les factures payées ou partiellement payées.
- **Détail facture (`/invoices/[id]`)** :
  - Document complet (`InvoiceDocument`), résumé financier, fiche client, impression.
  - Pour les factures payées : bouton **Télécharger PDF**, badge **Payée • Verrouillée**, édition et changement de statut bloqués (également protégés sur `/invoices/[id]/edit`).
  - Pour les factures non payées : changement de statut (*Brouillon*, *Envoyée*, *Payée*), bouton *Marquer comme payée totalement*, formulaire *Encaisser un acompte sur le reste*, bouton *Modifier* et *Supprimer* (avec modale de confirmation `ConfirmDialog`).

### Export PDF (`@react-pdf/renderer`)
- Génération vectorielle A4 via `InvoicePdfDocument` (`lib/pdf/invoice-pdf.tsx`) déclenchée côté navigateur par `downloadPaidInvoicePdf` (`lib/pdf/download-invoice-pdf.ts`) pour les factures **payées** ou **partiellement payées**.
- Affiche le logo PNG/JPG (ou monogramme), le statut exact (`PAYÉE`, ou `ENVOYÉE` / `EN RETARD` + `PARTIEL`), les lignes zébrées, le total, le montant déjà encaissé, le **Reste à payer** et les infos Wave Business / Orange Money / Virement.
- Route API `POST /api/invoices/pdf` également présente côté serveur (`runtime = "nodejs"`).

### Clients (`/clients`)
- Tableau zébré desktop et cartes mobile avec recherche, nombre de factures et total facturé en FCFA par client.
- Modale d'ajout et de modification (`Nom complet`, `Entreprise`, `Email`, `Téléphone`, `Adresse`, `Ville`) et suppression avec confirmation.

### Authentification & Onboarding (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/onboarding`)
- **Supabase Auth** (`@supabase/ssr`, `middleware.ts`) : inscription, connexion, réinitialisation de mot de passe, callback OAuth/email (`/auth/callback`) et déconnexion (`signOutAction`).
- **Protection des routes** : `middleware.ts` rafraîchit la session et redirige vers `/login` si non connecté, ou vers `/dashboard` si déjà connecté. `app/(app)/layout.tsx` vérifie `supabase.auth.getUser()` côté serveur et redirige vers `/onboarding` tant qu'aucune entreprise n'est rattachée à l'utilisateur.
- **Onboarding (`/onboarding`)** : création transactionnelle de l'entreprise et du membre `owner` via la RPC SQL `create_company_with_owner`.

### Paramètres (`/settings` → `/settings/company`, `/settings/invoicing`, `/settings/account`)
- **Entreprise** : upload logo vers le bucket public Supabase Storage `logos` (PNG/JPG/SVG ≤ 2 Mo) avec aperçu en-tête, coordonnées UEMOA, NINEA et RCCM.
- **Facturation & Paiements** : préfixe de numérotation, délai d'échéance par défaut, notes par défaut, coordonnées Wave Business, Orange Money et RIB/IBAN bancaire.
- **Compte & Sécurité** : nom complet, email, préférences de notifications, changement réel de mot de passe (`supabase.auth.updateUser`) et bouton *Se déconnecter*.
- Les modifications sont validées par Zod dans les Server Actions (`lib/actions/app-data.ts`), persistées dans PostgreSQL et propagées dans `TopBar`, `MobileSidebar`, `Dashboard`, `InvoiceEditor` et `InvoiceDocument` / PDF.

### Pages en attente (placeholders)
- `/products` et `/payments` utilisent actuellement `ComingSoonPage`.

---

## 3. Structure des fichiers

```text
izifacture/
├─ .agents/rules/
│  └─ izifacture-design-system.md   # Règle Antigravity always_on (tokens, CSS, zébrage, UX)
├─ app/
│  ├─ (auth)/
│  │  ├─ layout.tsx                 # Coquille d'authentification
│  │  ├─ login/page.tsx             # Connexion email / mot de passe
│  │  ├─ signup/page.tsx            # Création de compte
│  │  ├─ forgot-password/page.tsx   # Demande de réinitialisation
│  │  └─ reset-password/page.tsx    # Nouveau mot de passe
│  ├─ auth/callback/route.ts        # Échange du code Supabase Auth
│  ├─ onboarding/
│  │  ├─ layout.tsx                 # Garde onboarding (utilisateur sans entreprise)
│  │  └─ page.tsx                   # Création initiale de l'entreprise
│  ├─ (app)/
│  │  ├─ layout.tsx                 # Garde serveur Auth/Onboarding + hydratation Supabase
│  │  ├─ clients/page.tsx           # Liste & CRUD clients
│  │  ├─ dashboard/page.tsx         # Tableau de bord KPI, graphique, relances, tableau
│  │  ├─ invoices/
│  │  │  ├─ page.tsx                # Liste des factures avec filtres & recherche
│  │  │  ├─ new/page.tsx            # Création de facture (2 colonnes + aperçu)
│  │  │  └─ [id]/
│  │  │     ├─ page.tsx             # Détail facture, acomptes, PDF, suppression
│  │  │     └─ edit/page.tsx        # Édition pré-remplie (bloquée si payée)
│  │  ├─ payments/page.tsx          # Placeholder (à venir)
│  │  ├─ products/page.tsx          # Placeholder (à venir)
│  │  └─ settings/
│  │     ├─ page.tsx                # Redirection vers /settings/company
│  │     ├─ company/page.tsx        # Identité entreprise, upload logo Storage, NINEA/RCCM
│  │     ├─ invoicing/page.tsx      # Préfixe, délai, notes, Wave/OM/Banque
│  │     └─ account/page.tsx        # Profil, alertes, mot de passe, déconnexion
│  ├─ api/invoices/pdf/route.ts     # Route API PDF Node.js (optionnelle/future)
│  ├─ globals.css                   # Variables CSS, animations, @media print & reduced-motion
│  ├─ layout.tsx                    # Police Inter, lang="fr"
│  └─ page.tsx                      # Redirection vers /dashboard
├─ components/
│  ├─ dashboard/                    # overdue-list, recent-invoices, revenue-chart, stat-card
│  ├─ invoices/                     # invoice-document, invoice-editor, status-badge
│  ├─ layout/                       # app-shell, coming-soon-page, nav-items, side-rail, top-bar
│  ├─ settings/                     # settings-nav
│  └─ ui/                           # button, confirm-dialog
├─ lib/
│  ├─ actions/
│  │  ├─ app-data.ts                # Server Actions CRUD (factures, paiements, clients, paramètres)
│  │  └─ auth.ts                    # signOutAction, completeOnboardingAction
│  ├─ data/
│  │  ├─ mock-dashboard.ts          # Types & agrégations mensuelles / canaux de paiement
│  │  └─ mock-store.tsx             # Contexte client hydraté par Supabase + appels Server Actions
│  ├─ invoice/totals.ts             # Calculs purs en entiers (computeLineTotal, computeTotals)
│  ├─ pdf/
│  │  ├─ download-invoice-pdf.ts    # Génération & téléchargement PDF côté client
│  │  └─ invoice-pdf.tsx            # Gabarit @react-pdf/renderer
│  ├─ supabase/
│  │  ├─ app-data.ts                # fetchInitialAppData() côté serveur
│  │  ├─ client.ts                  # Client navigateur typé
│  │  ├─ server.ts                  # Client serveur SSR typé
│  │  ├─ middleware.ts              # updateSession() pour middleware.ts
│  │  └─ database.types.ts          # Types PostgreSQL générés via Supabase MCP
│  ├─ validation/schemas.ts         # Schémas Zod (clients, factures, paramètres, onboarding)
│  ├─ format.ts                     # formatFCFA, formatFCFACompact, formatDate, getInitials
│  └─ utils.ts                      # Helper cn()
├─ supabase/migrations/
│  ├─ 0001_init_schema.sql          # Tables, enums, index, schéma private
│  ├─ 0002_functions_triggers_rls.sql # Fonctions RPC, triggers (verrou payée, paiements), RLS, vue
│  ├─ 0003_storage_logos.sql        # Bucket public logos & politiques Storage
│  └─ 0004_advisor_hardening.sql    # Index FK supplémentaires et durcissement EXECUTE
├─ middleware.ts                    # Protection des routes & rafraîchissement session Supabase
├─ next.config.mjs                  # distDir séparé (.next-dev vs .next), externalPackages, alias canvas
├─ tailwind.config.ts               # Tokens couleurs, ombres et police Inter
└─ GEMINI.md                        # Ce fichier
```

---

## 4. Technologies utilisées

- **Framework** : Next.js `14.2.35` (App Router), React `18`, TypeScript `5` (strict).
- **Backend & Base de données** : Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL 17 (RLS, triggers, RPC `save_invoice`, `create_company_with_owner`), Storage (`logos`), validation `zod`.
- **Style** : Tailwind CSS `3.4.1`, `clsx`, `tailwind-merge`, police Google `Inter` (`next/font/google`).
- **Icônes** : `lucide-react`.
- **Graphiques** : `recharts`.
- **Génération PDF** : `@react-pdf/renderer` (`^4.9.2`).
- **Qualité** : ESLint (`eslint-config-next`), `tsc --noEmit`.

---

## 5. Décisions de design

Les règles détaillées sont imposées par [izifacture-design-system.md](file:///c:/Users/Abou%20D_G/Desktop/Saas/izifacture/.agents/rules/izifacture-design-system.md) :

- **Palette** : accent orange-rouge `#F2542D` (hover `#E04420`), bandeaux pêche `#FFF1EB` / bordure `#FBD5C5` / texte `#C93B18`, surfaces sombres `#1F1F1F` et `#2A2A2A` (TopBar & Sidebar), fond `#F4F4F5`, cartes blanches `#FFFFFF` avec bordures fines `#E7E7E9`.
- **Typographie & Chiffres** : `Inter`, tailles compactes (`20px` pour `h1`, `15px` pour sections, `13px` pour corps/tableaux/formulaires) et `tabular-nums` systématique sur les montants et dates.
- **Zébrage obligatoire des tableaux** : en-tête `#F4F4F5` et alternance `odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65` sur les lignes desktop et les cartes empilées mobile.
- **Badges de statut** : vert (*Payée*), orange (*Envoyée*), gris (*Brouillon*), rouge (*En retard*), plus badge ambre *Partiel* si `0 < amountPaid < total`.
- **Micro-animations** : transitions douces (`150–250ms`), élévation légère des `Button` et `StatCard` au survol, entrées `animate-fade-in-up` / `animate-fade-in-down`, avec respect de `@media (prefers-reduced-motion: reduce)`.
- **Impression (`@media print`)** : masque les barres de navigation (`.no-print`) pour imprimer uniquement `.print-only-container` (`InvoiceDocument`).

---

## 6. Instructions pour un futur modèle IA

1. **Respecter le Design System** : lire et appliquer `.agents/rules/izifacture-design-system.md` sur chaque nouveau composant ou page. Toujours utiliser `AppShell` pour les pages connectées et `Button` (`components/ui/button.tsx`) pour les boutons.
2. **Règles métier strictes des factures** :
   - **Montants en FCFA entiers uniquement** (jamais de float pour l'argent) via `computeLineTotal` et `computeTotals`, formatés avec `formatFCFA()` et `tabular-nums`.
   - **Pas de TVA** (`taxEnabled: false`, `taxRate: 0`) : `Total = Sous-total − Remise`.
   - À la création (`/invoices/new`), **ne pas afficher** *Numéro de facture* ni *Devise*.
   - Conserver les **2 modes de règlement** (*Payée totalement* vs *Avec reste à payer* avec saisie du reste en FCFA) ; `step="1"` sur les `<input type="number">` en FCFA pour éviter les blocages HTML5 avec `min="1"`.
   - **Une facture déjà payée est verrouillée** : ni modification, ni changement de statut.
   - **Téléchargement PDF** autorisé uniquement pour les factures *Payée* ou *Payée partiellement* (`canDownloadInvoicePdf`). Le PDF se génère côté client via `downloadPaidInvoicePdf` pour refléter l'état courant et éviter les conflits React interne de Next.js 14 en Route Handler.
3. **Localisation** : interface 100 % en français, dates `JJ/MM/AAAA` (`Africa/Dakar` via `formatDate`), téléphones au format UEMOA (`+221…`, `+225…`, `+223…`).
4. **Build & Dev Server** : `next.config.mjs` sépare `distDir` (`.next-dev` pour `next dev`, `.next` pour `next build`) afin qu'un `npm run build` ne corrompe jamais un `npm run dev` en cours. Après toute modification de code, vérifier avec `npx tsc --noEmit`, `npm run lint` et `npm run build`.
5. **Prochaines étapes prévues** : implémenter les pages `/products` et `/payments` (branchées sur la table `products` et `payments` déjà créées dans PostgreSQL), ajouter la vue publique `/f/[token]` (`get_public_invoice` déjà prête en SQL), la landing page `(marketing)` et les tests (Vitest / pgTAP / Playwright).
