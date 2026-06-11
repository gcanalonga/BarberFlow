# Plan: BarberFlow Client Dashboard — Three New Frames

## Context

The existing `App.tsx` renders a single authentication screen (Login/Sign-up). The user wants three new dashboard "frames" placed side-by-side with the login frame in a horizontal scrollable layout that mimics a multi-screen design preview. All frames must inherit the established dark design system (navy `#0F172A` background, slate `#1E293B` cards, emerald `#10B981` accents, Inter typography) and use existing shadcn/ui components wherever available.

---

## Architecture Decision

Render all four frames (Login + 3 Dashboard frames) in a **horizontal flex row** inside `App.tsx`, each constrained to `w-[390px] h-[844px]` (standard iPhone 14 ratio) with `overflow-y-auto` so each scrolls independently. The outer wrapper is a full-screen horizontal-scroll container. This produces a design-preview-style layout identical to Figma multi-screen mockups.

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/app/components/PhoneFrame.tsx` | Reusable wrapper: 390×844 shell, overflow-y-auto, dark bg, rounded corners, subtle shadow |
| `src/app/components/LoginFrame.tsx` | Extract current App.tsx auth logic into this component |
| `src/app/components/DashboardEmpty.tsx` | Frame 1 — no active appointment, booking flow step 1 |
| `src/app/components/BookingFlow.tsx` | Frame 2 — barber & time selection (steps 2 & 3) |
| `src/app/components/DashboardActive.tsx` | Frame 3 — active appointment card |

## Files to Modify

| File | Change |
|------|--------|
| `src/app/App.tsx` | Replace current JSX with horizontal frame row; import all four frame components |
| `src/styles/theme.css` | Fix `--border` from `rgba(...)` to hex `#243347` to eliminate parse errors across all inputs |

---

## Implementation Details

### `PhoneFrame.tsx`
```
- Props: children, label (frame title shown below)
- Outer: flex-col items-center gap-3
- Inner shell: w-[390px] h-[844px] rounded-[40px] overflow-hidden relative flex flex-col
  - background: var(--background)
  - box-shadow: 0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)
- Label below: muted text, small, frame name
```

### `LoginFrame.tsx`
Exact cut-paste of current App.tsx logic (useState hooks, JSX). App.tsx becomes a pure layout container.

### `DashboardEmpty.tsx` — Frame 1 (No Active Appointment)

**Header (sticky top):**
- Left: "Olá, Marcos 👋" (h2, foreground)
- Right: Avatar button (32px circle, initials "M", emerald bg)
- Avatar click → dropdown via Radix `DropdownMenu` from `src/app/components/ui/dropdown-menu.tsx`
  - "Editar Dados" (pencil icon)
  - "Meus Últimos Cortes" (clock icon)  
  - Separator
  - "Sair" (red, destructive color)

**Main body (scrollable):**
- Section title: "Agende seu horário"
- Service cards (3): each is a pressable card with:
  - Service name (bold), price (emerald, right-aligned)
  - Subtle checkbox/ring indicator on right
  - Selected state: emerald border, faint emerald bg tint
  - Use Radix card pattern from `ui/card.tsx`
- Services: "Corte de Cabelo — R$ 40,00", "Barba Completa — R$ 25,00", "Combo Cabelo + Barba — R$ 60,00"

**Sticky footer (absolute bottom-0):**
- bg: `var(--card)`, border-top hairline
- Left text: "Nenhum serviço selecionado" (muted) OR selected service name
- Right: "Avançar →" button — disabled (opacity-40, no pointer-events) when nothing selected; active emerald when selected
- Managed by local `selectedService` state

### `BookingFlow.tsx` — Frame 2 (Barber + Time Selection)

**Navigation header:**
- "← Voltar para Serviços" — small text link, muted-foreground, arrow-left lucide icon

**Step 2 — Barber Selection:**
- Section title: "Escolha o Barbeiro"
- Vertical list of 3 barbers, each a card row:
  - Round avatar (48px, colored initials: Y=indigo, L=amber, P=violet)
  - Name + specialty line
  - Star rating (★★★★☆ using lucide `Star` icon, filled/empty)
  - Selected state: emerald ring border
- Barbers: Yuri (⭐4.9), Lucas (⭐4.7), Pedro (⭐4.8)

**Step 3 — Date & Time Selection:**
- Section title: "Selecione o Horário"
- Two toggle tabs "Hoje" / "Amanhã" — use `ui/tabs.tsx` (Radix Tabs), styled with emerald active indicator
- Time slot grid (wrap, ~3 per row):
  - Normal: secondary bg, foreground text
  - Selected: emerald bg, white text
  - Disabled/Booked: opacity-30, strikethrough text, `cursor-not-allowed`
  - Slots: 09:00, 10:00 (selected), 11:00 (disabled), 14:00 (disabled), 15:00, 16:00, 17:00

**Sticky footer (active):**
- "Cabelo com Yuri • R$ 40,00" (foreground)
- Full-width emerald "Confirmar Agendamento" button (active)

### `DashboardActive.tsx` — Frame 3 (Active Appointment)

**Header:** Identical to Frame 1 (Olá, Marcos + avatar + dropdown)

**Main body:**
- Single prominent card: `ui/card.tsx`
  - Card title: "Seu Próximo Corte" (muted label above)
  - Large heading: "Corte de Cabelo com Yuri"
  - Row: calendar icon + "Hoje às 15:30"
  - Row: clock icon + "Duração: ~30 min"
  - Emerald badge: "● Confirmado" — use `ui/badge.tsx` with custom emerald variant
  - Subtle separator
  - Outline-only "Cancelar Agendamento" button (low contrast, destructive color text, transparent bg)

---

## Reusable Components & Utilities

- `src/app/components/ui/card.tsx` — service cards, appointment card
- `src/app/components/ui/badge.tsx` — "Confirmado" badge
- `src/app/components/ui/dropdown-menu.tsx` — avatar profile menu
- `src/app/components/ui/tabs.tsx` — Hoje/Amanhã toggle
- `src/app/components/ui/separator.tsx` — dividers
- `lucide-react` — ArrowLeft, Calendar, Clock, Star, User, LogOut, Scissors, ChevronDown

---

## Border Fix

Change `theme.css` line:
```css
--border: rgba(148, 163, 184, 0.15);   /* current — causes parse errors */
--border: #243347;                      /* fix — equivalent solid hex */
```
Also revert the one-off `borderWidth/borderStyle/borderColor` fix in App.tsx back to `border: "1px solid var(--border)"` for consistency.

---

## App.tsx Final Shape

```tsx
export default function App() {
  return (
    <div className="min-h-screen flex items-start gap-8 p-8 overflow-x-auto"
         style={{ backgroundColor: "#080F1A" }}>
      <PhoneFrame label="Login / Cadastro"><LoginFrame /></PhoneFrame>
      <PhoneFrame label="Dashboard — Sem Agendamento"><DashboardEmpty /></PhoneFrame>
      <PhoneFrame label="Fluxo de Agendamento"><BookingFlow /></PhoneFrame>
      <PhoneFrame label="Dashboard — Agendamento Ativo"><DashboardActive /></PhoneFrame>
    </div>
  );
}
```

---

## Verification

1. All four frames render side by side in the preview with correct 390×844 proportions
2. Login frame functions identically to before (tab switching, form inputs, role dropdown)
3. Service card selection in Frame 1 updates footer text and enables "Avançar"
4. Avatar dropdown opens and closes correctly with all three menu items
5. Barber selection + time slot selection in Frame 2 updates footer bar
6. Badge, card, tabs, and dropdown-menu all inherit dark theme tokens
7. No color parse errors in browser console (--border fix applied)
