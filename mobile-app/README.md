# CorpTube Mobile

React Native + Expo mobile app for [CorpTube](https://corptube.in). Uses the existing Express backend — no duplicate APIs.

## Architecture

See [MOBILE_ARCHITECTURE.md](./MOBILE_ARCHITECTURE.md) for the full migration plan (Phases 1–12).

## Prerequisites

- Node.js 20+
- Expo CLI / EAS CLI
- Xcode (iOS) / Android Studio (Android)
- CorpTube backend running (local: `http://localhost:5001`)

## Setup

```bash
# 1. Create folder (already done if cloning repo)
cd mobile-app

# 2. Install dependencies
npm install

# 3. Environment
cp .env.example .env
# Set EXPO_PUBLIC_API_URL to your backend (e.g. https://api.corptube.in)

# 4. Add placeholder assets (or replace with brand assets)
#    assets/icon.png, splash-icon.png, adaptive-icon.png

# 5. Start dev server
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator.

## Backend prerequisite (required for mobile auth)

The web app uses httpOnly cookies. Mobile needs Bearer tokens. Add to `backend/src/lib/auth.js`:

```javascript
export function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  const { token } = parse(req.headers.cookie || "");
  return token || null;
}
```

Also return `{ token }` in login/signup JSON responses for mobile clients.

## Native projects (Android / iOS)

```bash
# Generate android/ and ios/ folders
npx expo prebuild

# Run on device/simulator
npx expo run:android
npx expo run:ios
```

## Firebase setup

1. Create Firebase project (or reuse `corptube` web project)
2. Add Android app → download `google-services.json` → `mobile-app/`
3. Add iOS app → download `GoogleService-Info.plist` → `mobile-app/`
4. Enable Cloud Messaging
5. `expo-notifications` handles token → `POST /api/saveToken`

## Razorpay setup

1. Add `react-native-razorpay` (requires dev build, not Expo Go)
2. Use `EXPO_PUBLIC_RAZORPAY_KEY_ID` from dashboard
3. Flow: `POST /api/payments/order` → Razorpay checkout → `POST /api/payments/confirm`

## Builds

```bash
npm install -g eas-cli
eas login
eas init   # link EAS project, update app.config.ts extra.eas.projectId

# APK (internal testing)
npm run build:android:apk

# Android App Bundle (Play Store)
npm run build:android:aab

# iOS IPA (App Store)
npm run build:ios
```

## Implementation status

| Phase | Feature | Status |
|-------|---------|--------|
| 1 | Project setup | ✅ |
| 2 | Navigation shell | ✅ |
| 3 | Auth (login shell) | ✅ |
| 4 | Full auth flow | ✅ |
| 5 | Profile | ✅ |
| 6 | Home feed | ✅ |
| 7 | Skills / LMS | ✅ |
| 8 | Chat + Events | ✅ |
| 9 | Notifications | ✅ |
| 10 | Monetization | ✅ |

## Profile tab (Phase 5)

| Screen | Route | APIs |
|--------|-------|------|
| Dashboard | `app/(tabs)/profile/index.tsx` | `GET /api/auth/:id`, `GET /api/activity` |
| Settings | `app/profile/settings.tsx` | `PATCH /api/auth/updateprofile`, `PUT /api/auth/updatepassword`, `POST /api/media/upload` |
| Saved | `app/profile/saved.tsx` | `GET /api/interactions/saved` |
| Activity | `app/profile/activity.tsx` | `GET /api/activity`, `GET /api/activity?action=history` |
| User profile | `app/network/user/[id].tsx` | `GET /api/auth/:id`, `POST /api/support` |

## Monetization (Phase 10)

| Screen | Route | APIs |
|--------|-------|------|
| CorpCoins | `app/profile/coins.tsx` | `GET/POST /api/corp-coins` |
| Earnings | `app/profile/earnings.tsx` | `GET /api/monetization/earnings` |
| Bank | `app/profile/bank.tsx` | `GET/POST /api/monetization/bank` |
| Withdrawals | `app/profile/withdrawals.tsx` | `GET/POST /api/monetization/withdrawals` |
| Razorpay checkout | Skills & Events | `POST /api/payments/order` + `confirm` |

Set `EXPO_PUBLIC_RAZORPAY_KEY_ID` in `.env`. Razorpay requires a **dev build** (`expo run:ios/android`), not Expo Go.

## Notifications (Phase 9)

| Screen | Route | APIs |
|--------|-------|------|
| Inbox | `app/notifications.tsx` | `GET/PUT /api/notifications` |
| Bell badge | Home header | `GET /api/notifications?count=true` |
| Push token | `NotificationListener` | `POST /api/saveToken`, Socket `new-notification` |

## Network & Chat (Phase 8)

| Screen | Route | APIs |
|--------|-------|------|
| Network | `app/(tabs)/network/index.tsx` | `GET /api/conversations/:userId`, `GET /api/auth/allusers` |
| Chat | `app/chat/[userId].tsx` | Socket.io + `GET /api/messages/:partnerId` |

Socket events: `send-message`, `receive-message`, `typing`, `mark-as-read`

## Events (Phase 8)

| Screen | Route | APIs |
|--------|-------|------|
| Events list | `app/(tabs)/events/index.tsx` | `GET /api/events` |
| Event detail | `app/events/[slug].tsx` | `GET /api/events?slug=`, `POST /api/events/tickets` |
| My tickets | `app/events/checkin.tsx` | `GET /api/events/tickets` |

## Learn tab (Phase 7)

| Screen | Route | APIs |
|--------|-------|------|
| Explore + My Learning | `app/(tabs)/learn/index.tsx` | `GET /api/skills`, `GET /api/lms/dashboard` |
| Skill detail | `app/learn/skill/[id].tsx` | `GET /api/skills/:id`, `GET /api/learning/programs?skillId=` |
| Course hub | `app/learn/course/[slug].tsx` | `/api/learning/programs`, `/api/learning/studio`, `/api/lms/enrollments`, `/api/lms/tutor` |
| Certificates | `app/learn/certificates.tsx` | `GET /api/lms/certificates` |

Hub tabs: **Learn** · **Live** · **Doubts** · **Tasks** · **Quiz** · **Community**

## Folder guide

| Path | Purpose |
|------|---------|
| `app/` | Expo Router screens only |
| `src/api/` | Axios client + interceptors |
| `src/features/` | Domain modules (auth, feed, learn…) |
| `src/store/` | Redux Toolkit global state |
| `src/socket/` | Socket.io singleton |
| `src/theme/` | Design tokens |
| `src/constants/` | API endpoints (mirrors web) |
