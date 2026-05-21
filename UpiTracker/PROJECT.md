# Auto UPI Expense Tracker

A full-stack mobile-first Android application that automatically detects and tracks UPI expenses by reading SMS messages and app notifications. No manual entry required — transactions are captured in real-time as they happen.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     Android Device                       │
│                                                          │
│  ┌──────────┐  ┌────────────────────┐  ┌──────────────┐ │
│  │ SMS App  │  │ GPay / PhonePe /  │  │   Other      │ │
│  │          │──│ Paytm (Notifs)     │  │   Banks      │ │
│  └────┬─────┘  └────────┬───────────┘  └──────┬───────┘ │
│       │                 │                      │         │
│       ▼                 ▼                      ▼         │
│  ┌──────────────────────────────────────────────────┐   │
│  │           Native Kotlin Modules                   │   │
│  │                                                    │   │
│  │  ┌─────────────────┐  ┌────────────────────────┐  │   │
│  │  │SmsBroadcast     │  │UpiNotificationListener │  │   │
│  │  │Receiver         │  │Service                 │  │   │
│  │  └───────┬─────────┘  └───────────┬────────────┘  │   │
│  │          │                        │                │   │
│  │          └──────────┬─────────────┘                │   │
│  │                     ▼                              │   │
│  │            ┌──────────────┐                        │   │
│  │            │  UpiParser   │  (regex: amount,       │   │
│  │            │  (Kotlin)    │   receiver, date, app) │   │
│  │            └──────┬───────┘                        │   │
│  │                   │                                │   │
│  │                   ▼                                │   │
│  │          SharedPreferences                         │   │
│  │          (pending_sms / pending_notifs)            │   │
│  └──────────────────┬───────────────────────────────┘   │
│                     │                                    │
│                     ▼                                    │
│  ┌──────────────────────────────────────────────────┐   │
│  │              React Native App                     │   │
│  │                                                    │   │
│  │  ┌──────────┐  ┌──────────┐  ┌────────────────┐  │   │
│  │  │SmsListener│  │NotifList-│  │useTransaction  │  │   │
│  │  │(Bridge)  │  │ener      │  │Store (Zustand) │  │   │
│  │  │          │  │(Bridge)  │  │                │  │   │
│  │  └────┬─────┘  └────┬─────┘  └───────┬────────┘  │   │
│  │       │              │                 │           │   │
│  │       └──────────────┼─────────────────┘           │   │
│  │                      ▼                             │   │
│  │              AsyncStorage                          │   │
│  │              (local-first storage)                 │   │
│  └──────────────────┬───────────────────────────────┘   │
│                     │                                    │
│           User taps "Sync" button                        │
│                     │                                    │
└─────────────────────┼────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│                  FastAPI Backend                         │
│                                                          │
│  POST /api/summary/sync/batch                            │
│          │                                               │
│          ▼                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Categorizer │  │  MongoDB     │  │  Insights    │  │
│  │  (keywords)  │──│  (Beanie     │  │  Service     │  │
│  │              │  │   ODM)       │  │              │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  GET /api/transactions  (list + filter)                  │
│  GET /api/summary       (monthly totals, category break) │
│  GET /health                                                │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Mobile App (`D:\kd-project\UpiTracker`)

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.85.3 (CLI, bare workflow) |
| Language | TypeScript 5.8+ |
| State Management | Zustand 5.0 |
| Navigation | React Navigation 7.x (Bottom Tabs + Native Stack) |
| Charts | react-native-chart-kit 6.12 + react-native-svg |
| Local Storage | @react-native-async-storage/async-storage |
| HTTP Client | Axios |
| Native Modules | Kotlin (Android) |
| Min SDK | 24 (Android 7.0) |
| Target SDK | 35 |

### Backend (`D:\kd-project\backend`)

| Layer | Technology |
|-------|-----------|
| Framework | FastAPI 0.115+ |
| Language | Python 3.10+ |
| Database | MongoDB (via Motor async driver) |
| ODM | Beanie 1.27+ |
| Validation | Pydantic 2.10+ |
| Settings | pydantic-settings + python-dotenv |
| Server | Uvicorn |

---

## Project Structure

```
D:\kd-project\
├── UpiTracker\                          # React Native mobile app
│   ├── App.tsx                          # Entry: 3-stage init (checking → permissions → ready)
│   ├── index.js                         # AppRegistry.registerComponent
│   ├── app.json                         # App name: "UpiTracker"
│   ├── package.json
│   ├── tsconfig.json
│   │
│   ├── src\
│   │   ├── types\
│   │   │   └── index.ts                 # Transaction, Category, Filter, Summary, SyncResult
│   │   │
│   │   ├── native\                      # React Native bridge to Kotlin modules
│   │   │   ├── SmsListener.ts           # hasPermission, requestPermission, getPendingMessages, start, stop
│   │   │   └── NotificationListener.ts  # hasPermission, requestPermission, getPendingNotifications, start, stop
│   │   │
│   │   ├── services\
│   │   │   ├── permissions.ts           # Central permission orchestrator
│   │   │   ├── storage.ts               # AsyncStorage: transactions + synced_ids
│   │   │   └── syncManager.ts           # Manual sync: count unsynced, syncAll
│   │   │
│   │   ├── store\
│   │   │   └── useTransactionStore.ts   # Zustand: add, load, delete, sync, filter, tab
│   │   │
│   │   ├── api\
│   │   │   ├── client.ts                # Axios instance (baseURL: http://10.0.2.2:8000)
│   │   │   └── transactions.ts          # createTransaction, getTransactions, getSummary, syncBatch
│   │   │
│   │   ├── utils\
│   │   │   ├── parsers.ts               # Regex: extractAmount, extractReceiver, extractDate, isBankOrUpiMessage
│   │   │   ├── categorizer.ts           # Keyword-based: Food, Travel, Bills, Shopping, Entertainment, Others
│   │   │   ├── formatters.ts            # formatCurrency (₹), formatDate, getRelativeDate
│   │   │   └── insightsHelper.ts        # generateInsights: weekly/monthly spending analysis
│   │   │
│   │   ├── navigation\
│   │   │   ├── AppNavigator.tsx          # Bottom Tabs (Home, Transactions, Settings)
│   │   │   └── types.ts                 # Route param types
│   │   │
│   │   ├── screens\
│   │   │   ├── HomeScreen.tsx           # Dashboard: sync button, monthly total, chart, insights, recent txns
│   │   │   ├── TransactionsScreen.tsx   # Full list with FilterBar, long-press delete
│   │   │   ├── PermissionsScreen.tsx    # First-launch onboarding: SMS + Notification permission cards
│   │   │   └── SettingsScreen.tsx       # Permission status, re-check, clear data
│   │   │
│   │   └── components\
│   │       ├── TransactionCard.tsx       # Single transaction display
│   │       ├── SummaryChart.tsx          # BarChart (7-day) + PieChart (category breakdown)
│   │       ├── FilterBar.tsx             # Category filter chips
│   │       └── InsightCard.tsx           # Spending insights display
│   │
│   └── android\
│       └── app\src\main\
│           ├── AndroidManifest.xml       # RECEIVE_SMS, READ_SMS, SmsBroadcastReceiver, UpiNotificationListenerService
│           └── java\com\upitracker\
│               ├── MainApplication.kt     # Registers UpiTrackerPackage
│               ├── MainActivity.kt        # getMainComponentName = "UpiTracker"
│               ├── UpiTrackerPackage.kt   # BaseReactPackage: SmsReceiverModule, NotificationListenerModule
│               ├── SmsReceiverModule.kt   # Permission handling + SmsBroadcastReceiver
│               ├── NotificationListenerModule.kt  # Permission handling + UpiNotificationListenerService
│               └── UpiParserModule.kt     # Shared Kotlin regex parser (ParsedTransaction, UpiParser)
│
└── backend\                              # FastAPI Python backend
    ├── requirements.txt
    ├── .env                              # MONGODB_URL, MONGODB_NAME, API_PORT
    └── app\
        ├── main.py                       # FastAPI app, lifespan, CORS, routers, /health
        ├── config.py                     # Settings (env-based)
        ├── database.py                   # Motor client + Beanie init
        ├── models\
        │   └── transaction.py            # TransactionDocument (Beanie Document)
        ├── schemas\
        │   └── transaction.py            # Pydantic: Create, Response, List, Summary, SyncBatch
        ├── services\
        │   ├── categorizer.py            # Auto-categorize by keywords (same rules as mobile)
        │   └── insight_service.py        # Server-side insight generation
        └── routes\
            ├── transactions.py           # POST/GET/DELETE /api/transactions
            └── summary.py                # GET /api/summary, POST /api/summary/sync/batch
```

---

## Data Flow

### Transaction Capture (Local, Automatic)

```
SMS arrives (any UPI bank)
    │
    ▼
SmsBroadcastReceiver.onReceive()
    │
    ▼
UpiParser.isBankOrUpiMessage(text)  ──no──► discard
    │ yes
    ▼
UpiParser.parse(text, "SMS")
    │  extracts: amount, receiver, date, bankApp
    ▼
Store as JSON in SharedPreferences ("pending_sms")
    │
    ▼
(Next time app opens or calls getPendingSmsMessages)
    │
    ▼
React Native: permissionsService.processPendingMessages()
    │
    ▼
useTransactionStore.addTransaction()
    │  auto-categorizes via categorizer.ts
    ▼
AsyncStorage (permanent local storage)
```

### Notification Capture (Local, Automatic)

```
GPay/PhonePe/Paytm notification arrives
    │
    ▼
UpiNotificationListenerService.onNotificationPosted()
    │
    ▼
Filter by TARGET_PACKAGES + UPI keywords
    │
    ▼
UpiParser.parse(combinedText, "Notification", packageName)
    │
    ▼
Store as JSON in SharedPreferences ("pending_notifs")
    │
    ▼
(Same flow as SMS above)
```

### Manual Sync to Cloud (User-Initiated)

```
User taps "Sync (N)" button on HomeScreen
    │
    ▼
useTransactionStore.syncToServer()
    │
    ├─ Read synced IDs from AsyncStorage
    ├─ Filter unsynced transactions
    │
    ▼
POST /api/summary/sync/batch  { transactions: [...] }
    │
    ▼
FastAPI: for each transaction
    ├─ Parse date
    ├─ Auto-categorize (server-side)
    ├─ Insert into MongoDB (TransactionDocument)
    └─ Return result { local_id, server_id, status }
    │
    ▼
Response: { synced_count, failed_count, results }
    │
    ▼
Mobile: store successfully synced IDs in AsyncStorage
    │
    ▼
Next sync: only unsynced transactions are sent
```

---

## Data Models

### Transaction (Mobile, TypeScript)

```typescript
interface Transaction {
  id: string;           // Date.now().toString(36) + random
  amount: number;       // Parsed from SMS/notification
  receiver: string;     // Payee name or VPA
  category: Category;   // Auto-assigned: Food | Travel | Bills | Shopping | Entertainment | Others
  date: string;         // ISO string
  source: 'SMS' | 'Notification';
  raw_text: string;     // Original SMS/notification text
  bank_app: string;     // SBI, HDFC, ICICI, Axis, GPay, PhonePe, Paytm, Unknown
}
```

### TransactionDocument (Backend, Python)

```python
class TransactionDocument(Document):
    amount: float
    receiver: str
    category: str
    date: datetime
    source: str              # "SMS" or "Notification"
    raw_text: str
    bank_app: str
    synced_at: Optional[datetime] = None

    class Settings:
        name = "transactions"
        indexes = ["date", "category"]
```

---

## Native Android Modules

### SmsReceiverModule (Kotlin)

**Registered as:** `"SmsReceiver"`

| Method | Type | Description |
|--------|------|-------------|
| `hasSmsPermission()` | Promise\<boolean\> | Check RECEIVE_SMS permission |
| `requestSmsPermission()` | Promise\<boolean\> | Show system permission dialog |
| `startListening()` | void | (Reserved for future event-based listening) |
| `stopListening()` | void | (Reserved) |
| `getPendingSmsMessages()` | Promise\<string[]\> | Get + clear pending parsed SMS JSON |

**SmsBroadcastReceiver** — Intercepts `android.provider.Telephony.SMS_RECEIVED` (priority 999), filters by UPI/bank keywords, parses via `UpiParser`, stores in SharedPreferences.

### NotificationListenerModule (Kotlin)

**Registered as:** `"NotificationListener"`

| Method | Type | Description |
|--------|------|-------------|
| `hasNotificationPermission()` | Promise\<boolean\> | Check if enabled in system settings |
| `requestNotificationPermission()` | Promise\<boolean\> | Opens ACTION_NOTIFICATION_LISTENER_SETTINGS |
| `startListening()` | void | Opens notification listener settings |
| `getPendingNotifications()` | Promise\<string[]\> | Get + clear pending parsed notification JSON |

**UpiNotificationListenerService** — Filters by package names:
- `com.google.android.apps.nbu.paisa.user` (GPay)
- `com.phonepe.app` (PhonePe)
- `net.one97.paytm` (Paytm)

### UpiParser (Kotlin)

Shared regex engine used by both modules. Extracts:
- **Amount** — matches `Rs.`, `₹`, `INR` prefixed numbers, `debited/paid Rs.XXX`
- **Receiver** — matches `paid to X`, `sent to X`, `trf to X`, `vpa X`, `received from X`
- **Date** — matches `DD/MM/YY`, `DD-MMM-YYYY` formats
- **Source App** — detects GPay, PhonePe, Paytm, SBI, HDFC, ICICI, Axis from text or package name

### UpiTrackerPackage (Kotlin)

Extends `BaseReactPackage` (RN 0.85 new architecture). Registers both `SmsReceiverModule` and `NotificationListenerModule` via `getReactModuleInfoProvider()`.

---

## Auto-Categorization

Transactions are categorized based on keyword matching against the combined text of `raw_text + receiver`:

| Category | Keywords |
|----------|----------|
| Food | swiggy, zomato, dominos, pizza, mcdonalds, kfc, restaurant, cafe, starbucks, subway, burger, biryani, dosa |
| Travel | uber, ola, rapido, redbus, makemytrip, irctc, flight, railway, metro, fuel, petrol, train, bus, cab |
| Bills | electricity, water, gas, wifi, jio, airtel, recharge, bill, postpaid, prepaid, dth |
| Shopping | amazon, flipkart, myntra, ajio, nykaa, meesho, bigbasket, blinkit, zepto, dmart, reliance |
| Entertainment | netflix, hotstar, spotify, prime video, bookmyshow, pvr, inox, cinema, youtube premium |
| Others | (default — no keywords matched) |

---

## Screens

### PermissionsScreen (First Launch)

- Shown on first app open or when permissions are missing
- Two permission cards: SMS and Notification Listener
- Each card shows grant status (Granted / Not Granted) with a button
- SMS: opens system permission dialog
- Notification Listener: opens system settings page
- Listens for `AppState` changes to re-check when user returns from settings
- "Skip" option to proceed without granting
- Calls `onComplete` callback when both granted or user skips

### HomeScreen (Dashboard)

- **Header**: "UPI Tracker" title + Sync button (shows unsynced count)
- **Monthly Total Card**: Purple card showing current month's total spend + transaction count
- **Chart Toggle**: Weekly (bar) / Category (pie) switch
- **BarChart**: Last 7 days spending (react-native-chart-kit)
- **PieChart**: Category breakdown for current month
- **Insights**: Auto-generated spending insights (e.g., "High food spending this week")
- **Category Filter**: Horizontal chips (All, Food, Travel, Bills, Shopping, Entertainment, Others)
- **Recent Transactions**: Last 10 transactions with pull-to-refresh

### TransactionsScreen

- Full list of all transactions
- FilterBar for category/source filtering
- Long-press to delete with confirmation dialog

### SettingsScreen

- Real-time permission status display (On/Off for SMS and Notification)
- Re-check permissions on `AppState` change
- Clear all data button (with confirmation)

---

## API Endpoints

### Backend (FastAPI at http://10.0.2.2:8000)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/api/transactions` | Create a single transaction (auto-categorizes) |
| `GET` | `/api/transactions` | List transactions (filters: start_date, end_date, category, source, limit, skip) |
| `GET` | `/api/transactions/{txn_id}` | Get single transaction by ID |
| `DELETE` | `/api/transactions/{txn_id}` | Delete transaction by ID |
| `GET` | `/api/summary` | Monthly summary (total, daily avg, category breakdown, insights) |
| `POST` | `/api/summary/sync/batch` | Batch sync from mobile (used by Sync button) |

---

## Storage Keys (AsyncStorage)

| Key | Type | Description |
|-----|------|-------------|
| `@upi_tracker_transactions` | `Transaction[]` (JSON) | All captured transactions (newest first) |
| `@upi_tracker_synced_ids` | `string[]` (JSON) | IDs of transactions synced to server |
| `@upi_tracker_permissions_checked` | `"true"` | Flag: permissions screen has been shown |

---

## Permissions Flow

```
App Launch
    │
    ▼
permissionsService.isFirstLaunch()  ──true──► Show PermissionsScreen
    │ false                                   │
    ▼                                         ▼
permissionsService.allGranted()  ──false──► Show PermissionsScreen
    │ true                                          │
    ▼                                               ▼
Start native listeners                           User grants permissions
Load transactions from AsyncStorage                    │
Process pending messages (SMS + notifs)                ▼
Show AppNavigator                                onComplete callback
                                                    │
                                                    ▼
                                              Start native listeners
                                              Load transactions
                                              Process pending messages
                                              Show AppNavigator
```

---

## Setup & Running

### Prerequisites

- Node.js >= 22.11.0
- Python 3.10+
- MongoDB (local or Atlas)
- Android Studio + Android SDK
- React Native development environment

### Mobile App

```bash
cd D:\kd-project\UpiTracker
npm install
npx react-native run-android --active-arch-only
```

### Backend

```bash
cd D:\kd-project\backend
pip install -r requirements.txt
# Configure .env with MongoDB connection
uvicorn app.main:app --reload --port 8000
```

### Environment Variables (backend/.env)

```
MONGODB_URL=mongodb://localhost:27017
MONGODB_NAME=upi_tracker
API_PORT=8000
```

---

## Key Design Decisions

1. **Local-first storage** — All transactions stay on the device by default. No data is sent to the server unless the user explicitly taps "Sync". This protects user privacy and works offline.

2. **Manual sync only** — No auto-sync, no background sync, no network monitoring. The user controls when data leaves the device. Synced IDs are tracked locally to avoid re-uploading.

3. **SharedPreferences as staging** — Native Kotlin modules store parsed transaction JSON in SharedPreferences when the app is closed or backgrounded. When the app opens, it polls these pending messages and moves them into AsyncStorage.

4. **Dual parsing** — UPI regex parsing exists in both Kotlin (native, for background capture) and TypeScript (for the parsers.ts utility). The Kotlin `UpiParser` is the primary parser used during capture.

5. **Keyword-based categorization** — Simple keyword matching on raw text + receiver. Same rules on mobile and server for consistency. No ML/AI — deterministic and fast.

6. **No authentication** — The backend has no auth layer. The API is meant for personal use on localhost. For production, add JWT or API key auth.

7. **Emulator localhost** — API base URL is `http://10.0.2.2:8000` (Android emulator's way to reach host machine localhost). For physical devices, change to the machine's LAN IP.
