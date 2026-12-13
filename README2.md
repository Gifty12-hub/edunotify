# EduNotify

**Keeping every parent informed, one result at a time.**

EduNotify is a web-based platform that helps schools in Ghana digitally
manage student academic records and keep parents informed through SMS,
WhatsApp, email, and (eventually) a dedicated mobile app — with multilingual
support and AI-powered assistance for parents inside the web app.

This repository contains the **frontend** of EduNotify, built for the Women
Techsters Digital Accelerator sprint, using **React + TypeScript**.

---

## 1. The problem

In many Ghanaian basic and second-cycle schools, report cards and school
updates still travel home in a child's schoolbag, or are announced only at
in-person PTA meetings. This creates a communication gap:

- Parents miss results, fee deadlines, and school announcements because the
  paper never arrives, or arrives too late to act on.
- Schools have no reliable, auditable way to confirm a message reached a
  parent.
- Parents who work away from home, or who have children boarding at school,
  are structurally disadvantaged by paper-based communication.
- There is no early-warning system: a parent typically only finds out their
  child is struggling at the end of a term, when it is hardest to help.

## 2. The solution

EduNotify digitises school operations and the school-to-parent communication
link. Schools can publish results and general updates to linked parents or
guardians, and teachers can send individual academic records over the
preferred channel **they** have chosen:

- **SMS** — for parents without a smartphone or reliable data, and as a
  guaranteed fallback channel.
- **WhatsApp** — for rich, low-cost delivery where data is available.
- **Email** — for schools and parents who prefer a written, filed record.
- **Mobile app** *(planned)* — a dedicated EduNotify app for parents who want
  a running history of every result and update in one place.

Every notification can be sent in the parent's preferred language (starting
with English and Twi, with Ga and Ewe planned), so language is never the
reason a parent misses a report.

## 3. Who this is for

| User type | What they get |
|---|---|
| **School administrators** | A school-wide portal to enroll students, manage staff accounts and class/subject assignments, track fees and payments, maintain medical records, publish announcements, and manage parent access. |
| **Teachers** | A class- and subject-scoped portal to enter assessment, assignment, quiz, classwork, and homework records, and view relevant student medical information. |
| **Parents / guardians** | A private portal for linked children's academic and medical records, fee balances and online payments, and school announcements. Academic updates can also be sent to their preferred channel, including WhatsApp. |

## 4. How it's expected to operate

1. **A school signs up** and its first administrator creates the school workspace.
2. **The administrator enrolls students**, recording their full name, school
   ID, level (Basic, JHS, or SHS), class, and a linked parent/guardian contact.
3. **The administrator creates teacher accounts** and assigns their classes
   and subjects. Teachers can only access the classes and subjects assigned
   to their account.
4. **Teachers enter academic records** (assessments, assignments, quizzes,
   classwork, and homework) as work is completed. They can choose to notify
   the linked parent immediately through the parent's preferred channel.
   Parents can also view those records in their private portal.
5. **Administrators send term report cards** from the Results page. EduNotify
   generates an individual PDF from each student's saved scores and sends it
   directly to the linked parent's WhatsApp account.
6. **Administrators manage school operations** by recording fees and offline
   payments, maintaining student medical records, and publishing school or
   class announcements.
7. **Parents view their linked children's information** and can initiate
   Paystack checkout for fees configured for online payment.
8. **EduNotify's notification service** sends updates through the appropriate
   channel(s) using an SMS gateway (e.g. a local aggregator), the WhatsApp
   Business API, and a transactional email provider.
9. **Delivery is logged**, so the school can see which parents were reached
   and follow up directly with those who weren't (e.g. an outdated number).
10. **AI-powered features** layer on top of this pipeline:
   automatic translation of notification text, and early flags for students
   whose results suggest they need extra support, surfaced to teachers
   before end-of-term.

The frontend and the separate `edunotify-backend` repository provide the
authenticated role-based portals and school-scoped API used by these flows.

## 5. What's in this repository

This is the **frontend** of EduNotify — a React + TypeScript single-page
application built with Vite, Tailwind CSS, and React Router. It includes the
public website and authenticated school portals:

- **Home / Landing page** — explains what EduNotify does, how it works, and
  drives sign-ups.
- **Role-based login** — authenticates administrators, teachers, and parents,
  then opens the portal associated with the account.
- **School signup page** — creates a school workspace and its first
  administrator account.
- **About page** — the problem EduNotify solves, the approach, and who it's
  for.
- **Contact us page** — a contact form plus direct contact details.
- **School admin portal** — student enrollment, teacher assignments, fee and
  payment tracking, medical records, announcements, report-card delivery, and
  parent access.
- **Teacher portal** — assigned-class academic record entry and scoped access
  to student medical information.
- **Parent portal** — linked students' academic and medical records, fees,
  online payment, and school announcements.
- **AI assistant widget** — an in-app chatbot for general and role-scoped help.

Shared UI is built from reusable, typed components: `Navbar`, `Footer`, and
a small set of `Form` primitives (`FormShell`, `FormField`, `FormTextarea`,
`SubmitButton`) used consistently across Login, Signup, and Contact so the
three flows look and behave the same way.

## 6. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | [TypeScript](https://www.typescriptlang.org) | Catches prop/type mistakes at build time — every component, form value, and event handler in this project is typed. |
| Build tool | [Vite](https://vite.dev) | Fast dev server and builds, minimal config, first-class TypeScript support out of the box. |
| UI library | [React 19](https://react.dev) | Component-based UI, widely used, matches the rest of my stack (Next.js projects, etc.). |
| Routing | [`react-router-dom`](https://reactrouter.com) (v7) | Client-side routing between Home, Login, Signup, About and Contact without full page reloads — see §7 for details. |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) | Utility-first styling, wired directly into Vite via `@tailwindcss/vite` (no separate PostCSS config needed in v4). |
| Icons | [`lucide-react`](https://lucide.dev) | Lightweight, consistent, typed icon set used across the navbar, forms, and feature sections. |
| Linting | [`oxlint`](https://oxc.rs) | Fast linting, included in the default Vite React template. |

### Design system

The visual identity is intentionally rooted in the product itself rather
than a generic template: a deep indigo (`#1B3A4B`) as the primary brand
colour, a brushed-gold accent (`#D4A24C`) standing in for the moment a
notification lands, and a warm ivory background — paired with `Sora` for
display type and `Inter` for body text. Tokens live in `src/index.css` under
Tailwind v4's `@theme` block, so colours and fonts can be adjusted from one
place.

## 7. About `react-router-dom`

This project uses [`react-router-dom`](https://www.npmjs.com/package/react-router-dom)
(installed via `npm install react-router-dom`) to handle client-side
navigation between pages **without full page reloads**, which is essential
for a fast, app-like feel.

What it does in this project:

- `<BrowserRouter>` (in `src/main.tsx`) wraps the whole app and enables
  routing using the browser's History API (clean URLs, no `#` hashes).
- `<Routes>` and `<Route>` (in `src/App.tsx`) map each URL path to a page
  component:
  - `/` → `Home`
  - `/login` → `Login`
  - `/signup` → `Signup`
  - `/about` → `About`
  - `/contact` → `Contact`
- `<Link>` and `<NavLink>` (used throughout `Navbar`, `Footer`, and the
  pages themselves) replace plain `<a>` tags for internal navigation, so
  clicking between pages doesn't reload the whole app. `NavLink` is used
  specifically in the navbar because it can tell us when a link matches the
  current URL (`isActive`), which is how the active nav item gets
  highlighted. `react-router-dom` ships its own TypeScript types, so props
  like `to`, `end`, and the `isActive` render prop are all type-checked.

In short: React Router is what turns this project from a single static page
into a proper multi-page web app, while keeping navigation instant.

## 8. Project structure

```
edunotify/
├── index.html
├── package.json
├── tsconfig.json            # References tsconfig.app.json + tsconfig.node.json
├── tsconfig.app.json         # TS config for the app source (src/)
├── tsconfig.node.json        # TS config for Vite's own config file
├── vite.config.ts            # Vite config, includes the Tailwind plugin
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx               # App entry point, wraps <App /> in <BrowserRouter>
    ├── App.tsx                # Route definitions (Home, Login, Signup, About, Contact)
    ├── index.css              # Tailwind import + design tokens (@theme)
    ├── components/
    │   ├── Navbar.tsx          # Site navigation, responsive (desktop + mobile menu)
    │   ├── Footer.tsx          # Site footer with links and contact info
    │   ├── Form.tsx            # Shared, typed form building blocks (FormShell, FormField, etc.)
    │   └── NotificationShowcase.tsx  # Hero visual: a result reaching a parent on 3 channels
    └── pages/
        ├── Home.tsx            # Landing page: hero, features, how-it-works, CTA
        ├── Login.tsx           # Login form
        ├── Signup.tsx          # Signup form with parent/school role selector
        ├── About.tsx           # Mission, problem statement, approach
        └── Contact.tsx         # Contact form + contact details
```

## 9. Getting started

```bash
# install dependencies
npm install

# start the dev server
npm run dev

# type-check + build for production
npm run build

# preview the production build locally
npm run preview
```

`npm run build` runs `tsc -b` (a full TypeScript project build/type-check)
before `vite build`, so a type error will fail the build rather than slip
into production.

## 10. Roadmap / what's next

The initial role-based portals, student enrollment fields, and assessment
records are implemented across the frontend and backend repositories. The
following are the next logical build phases:

1. **Provider setup and delivery monitoring** — configure production SMS,
   WhatsApp Business, and email providers and monitor delivery outcomes.
2. **Multilingual notification templates** — starting with English and
   Twi.
3. **AI-powered features** — automatic translation, and early-warning
   flags for students whose results indicate they may need extra support.
4. **Parent-facing mobile app** — a dedicated app for parents as an
   additional channel alongside SMS, WhatsApp, and email.

Online fee checkout uses Paystack. Configure `PAYSTACK_SECRET_KEY` and
`PAYSTACK_CALLBACK_URL` in the backend environment before enabling it in
production; never expose the secret key in this frontend. Payment settlement
uses MongoDB transactions, so the backend database must support transactions
(for example, MongoDB Atlas or a replica set).

PDF report cards use the saved term scores. With Meta WhatsApp, configure
`META_WA_REPORT_TEMPLATE_NAME` as an approved document-header template when
messaging parents outside the 24-hour service window. Twilio delivery also
requires `PUBLIC_API_URL` to point to the deployed HTTPS backend so it can
retrieve a short-lived, encrypted PDF link; Twilio media sends must be within
an active WhatsApp service window.

## 11. Feasibility notes

EduNotify's core delivery mechanism (SMS, WhatsApp, email) relies on
services that already operate at scale in Ghana — local SMS aggregators,
the WhatsApp Business API, and standard email providers — so the technical
risk sits mainly in integration work rather than unproven technology. The
SMS channel in particular is deliberately treated as the guaranteed
fallback, since it doesn't require a smartphone or a data plan, which keeps
the product usable for the widest possible range of parents. The phased
roadmap above reflects that: the notification pipeline is designed to be
added incrementally behind the UI that already exists in this repository,
and TypeScript's type-checking is intended to keep that integration work
safer as the codebase grows past a single contributor.

---

Built by Gifty Akosua Arkoh as part of the Women Techster Sprint programme.