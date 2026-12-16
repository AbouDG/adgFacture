---
trigger: always_on
description: Règles de design system, CSS, mise en page, tableaux zébrés, micro-animations et conventions FCFA/UEMOA pour uniformiser toutes les pages d'IziFacture.
---

# IziFacture — Règles de Design System & UI

Appliquer strictement ces règles sur chaque nouvelle page, modal ou composant afin de conserver une interface uniforme, responsive et fidèle au Dashboard validé.

---

## 1. Couleurs & Tokens (`tailwind.config.ts`, `app/globals.css`)

- **Primaire / CTA** : `brand` `#F2542D` (hover `#E04420`), halo `shadow-[0_6px_16px_-2px_rgba(242,84,45,0.38)]`.
- **Bandeau d'accent / survol doux** : fond pêche `#FFF1EB`, bordure `#FBD5C5`, texte `#C93B18`.
- **Surfaces sombres (TopBar & Sidebar)** : fond `#1F1F1F`, surface élevée `#2A2A2A`, bordures `#2E2E30` / `#363638`, icônes inactives `#8E8E93`.
- **Fond & panneaux** : fond de l'application `#F4F4F5`, cartes `#FFFFFF`, sous-surfaces `#FAFAFA`, bordures `#E7E7E9`.
- **Textes** : principal `#18181B`, secondaire `#71717A`, atténué `#A1A1AA`.

---

## 2. Typographie, Montants FCFA & Dates (`lib/format.ts`, `lib/invoice/totals.ts`)

- **Police** : `Inter` (`--font-inter`), `lang="fr"`.
- **Hiérarchie compacte** :
  - Titre de page (`h1`) : `text-[20px] font-semibold tracking-tight text-[#18181B]`
  - Titre de section / carte : `text-[15px] font-semibold text-[#18181B]`
  - Corps, formulaires, tableaux, boutons : `text-[13px]`
  - Sous-titres / métadonnées : `text-[12px]` à `text-[12.5px] text-[#71717A]`
- **Montants en FCFA (sans TVA)** :
  - Toujours stocker/calculer en entiers (`number` entier, jamais de float pour l'argent) via `computeLineTotal` et `computeTotals` (sans TVA : `Sous-total − Remise = Total`).
  - Toujours formater avec `formatFCFA(montant)` (ex. `250 000 FCFA`) et appliquer la classe `tabular-nums`.
- **Règles métier des factures** :
  - À la création (`/invoices/new`), ne pas afficher les champs *Numéro de facture* ni *Devise*, ni de TVA.
  - Les factures validées sont **payées par défaut** et **une facture déjà payée est verrouillée** (non modifiable).
- **Dates** : toujours formater via `formatDate()` au format `JJ/MM/AAAA` (fuseau `Africa/Dakar`) avec `tabular-nums`.
- **Langue** : 100 % en français, numéros au format international UEMOA (`+221…`, `+225…`, `+223…`).

---

## 3. Architecture de Layout (`components/layout/`)

- Toute page de l'application connectée doit être enveloppée dans `AppShell` (`components/layout/app-shell.tsx`).
- **TopBar (`top-bar.tsx`)** : barre fixe sombre `#1F1F1F` (`h-14`), logo orange `#F2542D`, champ de recherche `⌘ K`, cloche de notifications avec pastille animée, et profil utilisateur.
- **Sidebar Desktop (`side-rail.tsx`)** : pilule sombre flottante `#1F1F1F` (`rounded-2xl sticky top-[72px]`) :
  - **Dépliée par défaut (`216px`)** affichant icône + libellé (*Tableau de bord*, *Factures*, *Clients*, *Produits*, *Paiements*, *Paramètres*) et bouton orange *Nouvelle facture*.
  - **Bouton plier/déplier** (`PanelLeftClose` / `PanelLeftOpen`) réduisant la barre en mode icônes (`54px`) avec infobulles au survol et persistance dans `localStorage` (`izifacture.sidebar.collapsed`).
- **Mobile (`< lg`)** : bouton hamburger dans la `TopBar` ouvrant le tiroir coulissant sombre `MobileSidebar`.
- **Panneau de contenu** : conteneur blanc `rounded-2xl bg-white border border-[#E7E7E9] shadow-card p-4 sm:p-6`.

---

## 4. Formes, Cartes & Tableaux (`components/dashboard/`, `components/invoices/`)

- **Rayons & profondeur** : `rounded-2xl` pour le panneau principal et la sidebar, `rounded-xl` pour les cartes et bandeaux, `rounded-lg` pour les inputs, boutons et icônes encadrées. Pas d'ombres lourdes : privilégier les bordures fines `#E7E7E9`.
- **Tableaux de données (règle de zébrage obligatoire)** :
  - En-tête (`thead tr`) : `border-b border-[#E7E7E9] bg-[#F4F4F5] text-[11.5px] font-semibold uppercase tracking-wider text-[#52525B]`.
  - **Alternance lignes impaires / paires** : `odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65 transition-colors duration-150` avec séparateurs `divide-[#ECECEF]`.
  - Appliquer le même zébrage (`odd:bg-white even:bg-[#F7F7F9] hover:bg-[#FFF1EB]/65`) aux cartes empilées mobile (`md:hidden`).
- **Badges de statut (`StatusBadge`)** :
  - **Payée (`paid`)** : vert (`bg-emerald-50 text-emerald-700 border-emerald-200/80`)
  - **Envoyée (`sent`)** : orange (`bg-orange-50 text-[#D9431E] border-orange-200/80`)
  - **Brouillon (`draft`)** : gris (`bg-zinc-100 text-zinc-600 border-zinc-200/90`)
  - **En retard (`overdue`)** : rouge (`bg-red-50 text-red-700 border-red-200/80`)
  - **Paiement partiel** (`0 < amountPaid < total`) : ajouter le badge ambre *Partiel*.

---

## 5. Micro-animations & Composants interactifs (`components/ui/button.tsx`, `app/globals.css`)

- **Boutons** : toujours réutiliser `Button` (`components/ui/button.tsx`) plutôt que des styles ad-hoc. Il inclut :
  - Survol : élévation `hover:-translate-y-[1px]` (et halo orange sur `variant="primary"`).
  - Clic : compression `active:translate-y-0 active:scale-[0.97]`.
  - Transition : `transition-all duration-200 ease-out`.
- **Entrées de blocs** : utiliser `animate-fade-in-up` (avec `animationDelay` échelonné de `60ms` par section si nécessaire) et `animate-fade-in-down` pour les popovers/menus déroulants.
- **Cartes interactives & KPI (`StatCard`)** : `hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(24,24,27,0.08)] transition-all duration-200 ease-out` et `group-hover:scale-105` sur le conteneur d'icône.
- **Icônes et flèches de liens** : léger glissement ou zoom au survol (`group-hover:translate-x-0.5`, `group-hover:scale-110`).
- **Accessibilité** : conserver `@media (prefers-reduced-motion: reduce)` dans `app/globals.css` et éviter toute animation bloquante ou excessive (> 350ms).
