# CorpTube Mobile — Architecture & Migration Plan

> **Stack:** React Native · Expo SDK 52 · TypeScript · Expo Router · Redux Toolkit · TanStack Query · NativeWind · Socket.io · Firebase · Razorpay

**Backend:** Reuse existing Express API at `backend/` — no new APIs unless noted (Bearer token support).

---

## PHASE 1 — Web → Mobile Migration Map

### Authentication

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/authpage` | `app/(auth)/login.tsx` | `POST /api/auth/login` | Form validation, account types | Biometric unlock option; single-column form |
| `/authpage` (signup tab) | `app/(auth)/signup.tsx` | `POST /api/auth/signup` | `pendingSignup` flow → SecureStore | Step wizard instead of tabs |
| `/otp` | `app/(auth)/otp.tsx` | `POST /api/auth/signup` (with code) | OTP timer, resend | Auto-fill OTP (SMS/email deep link) |
| `/resetpassword` | `app/(auth)/reset-password.tsx` | `POST /api/auth/resetpassword` | Token from deep link | Universal link handler |
| `/authpage` (forgot) | `app/(auth)/forgot-password.tsx` | `POST /api/auth/resetpasstoken` | Email validation | Inline modal vs full screen |
| `/google-callback` | `app/(auth)/google-callback.tsx` | `POST /api/auth/googleauthcreation` | OAuth state | Use `expo-auth-session` |
| — | `app/(auth)/onboarding.tsx` | — | Account type picker | Swipeable carousel (new) |
| — | `app/index.tsx` (splash) | `GET /api/auth/me` | Session restore | Animated logo + skeleton |

**Reusable from web:** `src/features/auth/constants.js`, account types from `src/config/index.js`  
**Critical backend change:** Add `Authorization: Bearer <jwt>` support in `backend/src/lib/auth.js` (mobile cannot rely on httpOnly cookies).

---

### Home Feed

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/` (HomePageClient) | `app/(tabs)/home/index.tsx` | `GET /api/uploads/getpost`, `getvideo`, `getuppladpost` | `feed.service.js`, 3-slice merge | Vertical scroll; TikTok-style video tab |
| `/posts/[name]` | `app/post/[id].tsx` | `GET /api/uploads/posts/:id`, interaction APIs | `postInteractionSlice` | Bottom sheet comments; gesture back |
| `/agenda/dashboard` | `app/(tabs)/home/agenda.tsx` | Same feed APIs + topic filter | `AgendaDashboardClient` logic | Chip filters sticky header |
| `/agenda/[topic]` | `app/agenda/[topic].tsx` | Feed APIs + search | Topic normalization | — |

**Reusable:** `postsSlice`, `getvideoslice`, `ticketraiseslice`, `postInteractionSlice`, `FEED_BLOCK_SIZE`  
**React Query keys:** `['feed','posts',page]`, `['feed','videos',page]`, `['feed','events',page]`

---

### Skills & LMS (Learn Tab)

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/Skills/skillLists` | `app/(tabs)/learn/index.tsx` | `GET /api/skills` | `skillSlice` | Card grid; Duolingo-style progress rings |
| `/Skills/[id]` | `app/learn/skill/[id].tsx` | `GET/POST /api/skills/:id` | `skillsinteractionSlice` | Hero + CTA sticky footer |
| `/courses/[slug]/learn` | `app/learn/course/[slug].tsx` | `/api/lms/*`, `/api/learning/*` | `lms.service.js`, `learning.service.js` | Bottom nav: Lessons · Live · Doubts · Quiz |
| `/Skills/studio` | `app/learn/studio/index.tsx` | `GET/POST /api/learning/studio` | `InstructorStudioClient` | Creator-only tab |
| `/Skills/studio/[slug]` | `app/learn/studio/[slug].tsx` | `/api/learning/programs` | `SkillProgramWizard` | Multi-step native wizard |
| `/certificates/verify/[code]` | `app/learn/certificate/[code].tsx` | `GET /api/learning/certificates` | Verify flow | QR scanner via `expo-camera` |

**LMS sub-screens (new mobile routes):**
- Live class → `app/learn/live/[id].tsx` — Socket `useLiveClassSocket` events
- Quiz → `app/learn/quiz/[id].tsx` — `POST /api/learning/quizzes`
- Assignments → `app/learn/assignment/[id].tsx`
- Doubts → `app/learn/doubts.tsx`
- AI Tutor → `app/learn/tutor.tsx` — `POST /api/lms/tutor`
- Streak → Profile widget — `GET /api/learning/gamification`

---

### Projects

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/projects/moreprojects` | `app/(tabs)/home/projects.tsx` | `GET /api/projects` | `projectsSlice` | Horizontal carousel on home |
| — | `app/project/[id].tsx` | `GET /api/projects/:id` | Interaction handlers | LinkedIn-style project card |

---

### Events (Events Tab)

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| Feed events | `app/(tabs)/events/index.tsx` | `GET /api/uploads/getuppladpost`, `GET /api/events` | `ticketraiseslice`, `events.service.js` | Calendar + list toggle |
| `/events/[slug]` | `app/events/[slug].tsx` | `GET /api/events`, tickets | `EventDetailClient` | Ticket purchase bottom sheet |
| `/events/checkin` | `app/events/checkin.tsx` | `POST /api/events/checkin` | `EventCheckinClient` | QR display (full screen) |
| `/events/scan` | `app/events/scan.tsx` | `POST /api/events/verify-ticket` | Scanner logic | Camera-native scanner |

---

### Network (Network Tab)

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/searchpage/searchHere` | `app/(tabs)/network/index.tsx` | `GET /api/auth/allusers`, `GET /api/search` | `authSlice.fetchAllUsers` | Search bar + filters |
| `/interact/[id]` | `app/chat/[userId].tsx` | Socket.io + `/api/messages/*` | `useSocket.js`, `InteractChatClient` | WhatsApp-style bubbles |
| `/interact/list` | Merged into Network tab | `GET /api/conversations/:userId` | Conversation list | Swipe actions |
| — | `app/network/user/[id].tsx` | `GET /api/auth/:id` | `DashboardPageClient` profile section | Connect / Message CTAs |

**Socket events:** `send-message`, `receive-message`, `typing`, `mark-as-read`, `message-read`

---

### Profile & Dashboard

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/dashboard/[id]` | `app/(tabs)/profile/index.tsx` | `GET /api/auth/:id` | `DashboardPageClient` | Cover photo parallax |
| `/dashboard/[id]/activity` | `app/profile/activity.tsx` | `GET /api/activity` | `ActivityHistoryClient` | Heatmap calendar |
| `/dashboard/savedobject` | `app/profile/saved.tsx` | `GET /api/interactions/saved` | `SavedObjectClient` | Tabbed: Posts · Skills · Projects |
| `/Settings` | `app/profile/settings.tsx` | `PATCH /api/auth/updateprofile`, etc. | `SettingsPageClient` | Native settings groups |
| `/uploads` | `app/upload/index.tsx` | Upload APIs | `ContentUploadView` | Camera-first upload flow |
| `/uploadsAll/*` | `app/upload/[type].tsx` | `POST /api/uploads/post\|video\|uploadpost` | Upload clients | `expo-image-picker` |

---

### Notifications

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/notifications` | `app/notifications.tsx` | `GET/PUT /api/notifications` | `notificationsSlice` | Grouped by date; swipe read |
| Header bell | Tab bar badge + push | Socket `new-notification` | `NotificationListener` | FCM + in-app banner |

**Push:** `POST /api/saveToken` via `@react-native-firebase/messaging` or `expo-notifications`

---

### Monetization & CorpCoins

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| CorpCoins (Settings) | `app/profile/coins.tsx` | `GET/POST /api/corp-coins` | `CorpCoinsView` | Gamified coin wallet |
| Earnings | `app/profile/earnings.tsx` | `GET /api/monetization/earnings` | `monetizationSlice` | Chart (Victory Native) |
| Bank | `app/profile/bank.tsx` | `GET/POST /api/monetization/bank` | `BankVerificationView` | Document camera upload |
| Withdrawals | `app/profile/withdrawals.tsx` | `GET/POST /api/monetization/withdrawals` | `WithdrawalsView` | Status timeline |

**Payments:** Razorpay via `react-native-razorpay` — `POST /api/payments/order` + `confirm`

---

### Business News

| Web Page | Mobile Screen | APIs | Reusable Logic | Mobile UI Changes |
|----------|---------------|------|----------------|---------------------|
| `/news/[category]` | `app/news/[category].tsx` | `GET /api/news?category=` | `news.service.js`, constants | In-app WebView or reader mode |
| Home news widget | `app/(tabs)/home/news.tsx` | Same | Category chips | Horizontal story cards |

---

### Admin (Optional v2)

| Web | Mobile | APIs |
|-----|--------|------|
| `/admin/activity` | `app/admin/activity.tsx` | `GET /api/admin/activity` |
| `/admin/monetization` | `app/admin/monetization.tsx` | `GET /api/admin/monetization` |

---

## PHASE 2 — Folder Structure

```
mobile-app/
├── app/                          # Expo Router file-based routes
│   ├── _layout.tsx               # Root layout (providers, fonts, theme)
│   ├── index.tsx                 # Splash → auth gate
│   ├── (auth)/                   # Unauthenticated stack
│   ├── (tabs)/                   # Main bottom tab navigator
│   ├── (modals)/                 # Upload, filters, share sheets
│   └── [feature]/                # Deep links: post, chat, events, learn
├── src/
│   ├── api/                      # Axios instance, interceptors, endpoint constants
│   ├── components/               # Shared UI: Button, Card, Skeleton, Avatar
│   ├── features/                 # Domain modules (mirror web features/)
│   │   ├── auth/
│   │   ├── feed/
│   │   ├── learn/
│   │   ├── chat/
│   │   ├── events/
│   │   ├── profile/
│   │   ├── monetization/
│   │   └── notifications/
│   ├── hooks/                    # useAuth, useSocket, useInfiniteFeed, useTheme
│   ├── services/                 # Thin API wrappers (port from web services/)
│   ├── store/                    # Redux Toolkit slices + persist config
│   ├── navigation/               # Tab config, linking, deep link map
│   ├── theme/                    # Colors, typography, spacing, dark mode tokens
│   ├── types/                    # API response types, navigation types
│   ├── constants/                # Routes, account types, pagination (from web config)
│   ├── utils/                    # Formatters, validators, secure storage helpers
│   └── socket/                   # Socket.io client singleton + event types
├── assets/                       # Images, fonts, Lottie animations
├── android/                      # Generated by prebuild
├── ios/                          # Generated by prebuild
├── app.config.ts                 # Expo config (bundle ID, plugins)
├── eas.json                      # EAS Build profiles
├── tailwind.config.js            # NativeWind theme extension
└── package.json
```

| Folder | Purpose |
|--------|---------|
| `app/` | Routes only — thin wrappers that compose feature screens |
| `src/api/` | HTTP layer: base URL, auth header injection, error normalization |
| `src/features/` | Business logic per domain; each has `components/`, `hooks/`, `types/` |
| `src/store/` | Global state: auth session, UI preferences, offline queue |
| `src/services/` | 1:1 ports of web `*.service.js` files — same API contracts |
| `src/socket/` | Real-time: chat, notifications, live class |
| `src/theme/` | Design system tokens — single source for NativeWind + Reanimated |
| `src/types/` | TypeScript contracts generated/aligned with backend responses |
| `src/navigation/` | Deep linking config mapping web URLs → mobile routes |

---

## PHASE 3 — Navigation Architecture

```
Root Stack
├── (auth)          → login, signup, otp, onboarding, forgot/reset
├── (tabs)          → main app
│   ├── home        → feed, agenda, news strip
│   ├── learn       → skills marketplace, my courses, studio
│   ├── events      → discover, tickets, check-in
│   ├── network     → search users, conversations entry
│   └── profile     → dashboard, coins, settings
├── chat/[userId]   → modal stack conversation
├── notifications → full screen inbox
├── upload          → create content flow
└── settings        → nested stack
```

**Bottom tabs:** Home · Learn · Events · Network · Profile  
**Floating action:** Upload (center or home header)  
**Deep links:** `corptube://post/:id`, `corptube://chat/:userId`, `corptube://course/:slug`

---

## PHASE 4 — Authentication

1. **Splash** → read JWT from `expo-secure-store`
2. **Valid token** → `GET /api/auth/me` → `(tabs)`
3. **No token** → `(auth)/onboarding` → login/signup
4. **Signup** → store pending data in SecureStore → OTP screen → create account → save JWT from response body *(requires backend to return token in JSON for mobile)*
5. **Logout** → `POST /api/auth/logout` + clear SecureStore + reset Redux/React Query cache

**Storage:**
- `expo-secure-store`: JWT token (never AsyncStorage)
- Redux persist (AsyncStorage): user profile cache, preferences
- Zustand (optional): ephemeral UI state (sheet open, active tab)

---

## PHASE 5 — Design System

**Inspiration blend:**
- **LinkedIn** — professional profile, network tab
- **Instagram** — feed cards, stories-style news
- **YouTube** — video player, fullscreen gestures
- **Duolingo** — streaks, gamification, learn tab
- **Linear** — dark mode, micro-interactions
- **Notion** — clean typography, content hierarchy

**Tokens:** `src/theme/tokens.ts` — primary `#0A66C2` (CorpTube blue), semantic colors, 4pt grid  
**Components:** Skeleton loaders on every list; `react-native-reanimated` page transitions  
**Accessibility:** `accessibilityLabel`, min 44pt touch targets, Dynamic Type support  
**Dark mode:** `useColorScheme` + NativeWind `dark:` variants

---

## PHASE 6–10 — Feature Summaries

### Home Feed
- TanStack Query `useInfiniteQuery` for 3 feed types
- Merge + sort client-side (same as `HomePageClient`)
- Optimistic like/save via `postInteraction` mutations
- Pull-to-refresh: `queryClient.invalidateQueries(['feed'])`

### Learn (Skills/LMS)
- Tabbed course player: Video · Notes · Discussion · Quiz
- Offline lesson metadata cache (future: expo-video download)
- Live class: Socket + optional WebRTC (`useLiveClassWebRTC` port)

### Chat
- Socket.io with `extraHeaders: { Authorization: Bearer }` 
- Optimistic message bubble → ack from `message-sent`
- Image upload via `POST /api/media/upload` (folder: `chatmedia`)

### Notifications
- FCM token → `POST /api/saveToken`
- Foreground: in-app toast; background: system notification
- Tap → deep link to relevant screen

### Monetization
- Razorpay checkout for skills/courses/events
- CorpCoins wallet with redeem flows
- Creator earnings gated by `GET /api/monetization/status`

---

## PHASE 11 — Setup & Build Commands

See `README.md` in `mobile-app/` for full commands.

### Quick start
```bash
cd mobile-app
npm install
cp .env.example .env
npx expo start
```

### Builds (EAS)
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview    # APK
eas build --platform android --profile production # AAB
eas build --platform ios --profile production     # IPA
```

### Environment variables
```
EXPO_PUBLIC_API_URL=https://api.corptube.in
EXPO_PUBLIC_SOCKET_URL=https://api.corptube.in
EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxx
EXPO_PUBLIC_FIREBASE_*=(from Firebase console)
```

---

## PHASE 12 — Implementation Order

| Step | Scope | Status |
|------|-------|--------|
| 1 | Project setup, theme, API client | ✅ Done |
| 2 | Navigation shell (tabs + auth stack) | ✅ Done |
| 3 | Authentication flow | ✅ Done |
| 4 | Full auth (signup, OTP, reset) | ✅ Done |
| 6 | Home feed | ✅ Done |
| 7 | Skills / Learn (LMS hub) | ✅ Done |
| 5 | Profile (dashboard, settings, saved, activity) | ✅ Done |
| 8 | Chat + Events | ✅ Done |
| 9 | Notifications (inbox, badge, push) | ✅ Done |
| 10 | Monetization (CorpCoins, earnings, Razorpay) | ✅ Done |

### Backend prerequisites (before auth works on device)
1. `getTokenFromRequest()` — accept `Authorization: Bearer`
2. Login/signup responses — include `{ token }` in JSON for mobile
3. Socket.io middleware — accept Bearer token in handshake `auth.token`

### Scale considerations (10K → 1M users)
- React Query stale/cache times per feed type (60s posts, 5m profile)
- Socket connection pooling per user session; reconnect with exponential backoff
- Image CDN via Cloudinary transforms (`w_400,q_auto`)
- Pagination everywhere — never load full lists
- Feature flags via remote config (Expo Updates)
- Error boundary + Sentry per screen
- Offline queue for likes/saves (redux-offline pattern)
