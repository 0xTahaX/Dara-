# Project status

Statuses: Not started / Partial / Implemented & tested / Implemented but not fully tested / Needs config / Deferred / Known issue.

| Feature                                                                                | Status                           |
| -------------------------------------------------------------------------------------- | -------------------------------- |
| Project setup (Phase 0 tooling and placeholder)                                        | Implemented & tested             |
| Vercel deployment                                                                      | Not started                      |
| Phase 1: design tokens, dark/light themes, typography, RTL                             | Implemented & tested             |
| Phase 1: theme provider and reusable theme toggle                                      | Implemented & tested             |
| Phase 1: shadcn-style UI primitives                                                    | Implemented & tested             |
| Phase 1: reusable Dara presentation components                                         | Implemented & tested             |
| Phase 1: Persian number, Toman, and Jalali date display helpers                        | Implemented & tested             |
| Phase 1: internal design-system showcase in both themes                                | Implemented & tested             |
| Phase 12 reminder: remove or protect `/design-system` before production                | Known issue                      |
| Phase 2: app route group, shell layout, and 11 placeholder routes                      | Implemented & tested             |
| Phase 2: single-source RTL navigation and active route state                           | Implemented & tested             |
| Phase 2: responsive mobile navigation drawer and topbar                                | Implemented but not fully tested |
| Phase 2: loading, error, and not-found page states                                     | Implemented & tested             |
| Phase 2: user identity is mock data; replace during Phase 7 authentication             | Deferred                         |
| Phase 2: search, notifications, and logout are UI-only placeholders                    | Deferred                         |
| Dashboard: financial summary, income and expenses by period                            | Not started                      |
| Dashboard: account balances, expense trends, category breakdown                        | Not started                      |
| Dashboard: savings goal progress and upcoming commitments                              | Not started                      |
| Budget status and budgeting (awaiting product definition)                              | Not started                      |
| Account management (cash, wallets, bank accounts, etc.)                                | Not started                      |
| Income and expense entry and categorization                                            | Not started                      |
| Transfers between accounts                                                             | Not started                      |
| Transaction history, search, and filtering                                             | Not started                      |
| Reports and account balance calculations                                               | Not started                      |
| Savings goals: amount, start/end dates, and contributions                              | Not started                      |
| Savings goals: progress, amount remaining, time estimate, prioritization               | Not started                      |
| Installment plans: plan creation, down payment, and due-date schedule                  | Not started                      |
| Installments: partial/full payments, paid/overdue states, outstanding balance, history | Not started                      |
| Installment plans: cancellation and archiving                                          | Not started                      |
| Assets: cash, bank balances, metals, foreign currencies, crypto, investments           | Not started                      |
| Net worth and asset value history                                                      | Not started                      |
| Trading journal: trades, strategy, and mental state                                    | Not started                      |
| Trading tools: risk/return, stop loss, targets, performance analysis, statistics       | Not started                      |
| Debts tracking                                                                         | Not started                      |
| Notes: create, organize, search, pin, and link to supported records                    | Not started                      |
| Shared expenses                                                                        | Not started                      |
| Achievements and progress system                                                       | Not started                      |
| Notifications and reminders                                                            | Not started                      |
| Economic news and Fear & Greed index                                                   | Not started                      |
| Telegram integration                                                                   | Not started                      |
| Read-only blockchain integrations                                                      | Not started                      |
| AI financial assistant                                                                 | Not started                      |
| Money calculation core and financial rule coverage                                     | Not started                      |
| Repository/service data access layer                                                   | Not started                      |
| Supabase PostgreSQL schema and incremental migrations                                  | Not started                      |
| Row Level Security and ownership enforcement                                           | Not started                      |
| Supabase Auth, secure sessions, and profile                                            | Not started                      |
| Connect modules to real user data                                                      | Not started                      |
| Market data providers, freshness, and error handling                                   | Not started                      |
| Security, accessibility, and full final E2E hardening                                  | Not started                      |

## Phase 2 notes

- `/` redirects to `/dashboard` for the unauthenticated shell preview. Authentication will gate this redirect and protected routes in Phase 7.
- `src/lib/mock/current-user.ts` provides placeholder identity data until Phase 7. It is not an authenticated profile.
- Global search, notifications, and both logout controls are UI-only and have no backend behavior.
- Product pages intentionally remain under construction. Their actual UI is scheduled for Phases 3 and 4.
- The Playwright interaction tests are written but could not be run because Chromium was unavailable and its browser CDN download failed. Server-rendered checks verified all 11 routes, their active links, the root redirect, `/design-system`, and the 404 fallback.
