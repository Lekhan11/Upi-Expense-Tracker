# Auto UPI Expense Tracker

An automated expense tracking system that captures UPI transaction details from SMS notifications sent by banks and payment apps, categorizes spending automatically, and provides visual analytics and spending insights.

Built with **React Native** (mobile), **FastAPI** (backend), and **MongoDB** (database).

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Backend Setup](#backend-setup)
  - [Mobile App Setup](#mobile-app-setup)
  - [Android Native Module Configuration](#android-native-module-configuration)
- [How It Works](#how-it-works)
- [API Endpoints](#api-endpoints)
- [Supported Apps & Banks](#supported-apps--banks)
- [Expense Categories](#expense-categories)
- [Screens](#screens)
- [Testing](#testing)
- [Future Enhancements](#future-enhancements)
- [License](#license)

---

## Features

- **Automatic SMS Capture** — Intercepts UPI transaction SMS via Android `BroadcastReceiver` in real time
- **Notification Listener** — Captures payment notifications from GPay, PhonePe, and Paytm
- **Smart Parsing** — Regex-based extraction of amount, receiver, date, and bank from SMS text
- **Auto-Categorization** — Keyword-matching classifies transactions into Food, Travel, Shopping, Bills, Entertainment, or Others
- **Local-First Storage** — `AsyncStorage` keeps data on-device; optional cloud sync to MongoDB
- **Visual Analytics** — Bar charts (7-day spending) and pie charts (category breakdown) via `react-native-chart-kit`
- **Spending Insights** — Backend-generated alerts for high spending, top categories, and transaction frequency
- **Cross-Platform Mobile** — React Native with Android focus; Kotlin native modules for SMS/notification access
- **REST API** — FastAPI backend with full CRUD, filtering, batch sync, and monthly summary endpoints

---

## Tech Stack

### Mobile App (`UpiTracker/`)

| Technology | Purpose |
|---|---|
| React Native 0.85 | Cross-platform mobile framework |
| TypeScript | Type-safe development |
| React Navigation 7 | Stack + tab navigation |
| Zustand 5 | Lightweight global state management |
| Axios | HTTP client for backend communication |
| react-native-chart-kit | Bar and pie chart rendering |
| react-native-svg | SVG support for charts |
| AsyncStorage | On-device data persistence |
| Kotlin | Native Android modules (SMS + notifications) |

### Backend (`backend/`)

| Technology | Purpose |
|---|---|
| FastAPI | Async REST API framework |
| Uvicorn | ASGI server |
| Motor | Async MongoDB driver |
| Beanie 1.27 | MongoDB ODM (Object-Document Mapping) |
| Pydantic 2 | Data validation and serialization |
| pydantic-settings | Environment-based configuration |
| MongoDB | Document database |

---

## Project Structure

```
Upi-Expense-Tracker/
├── .gitignore
├── README.md
├── PROJECT_REPORT_DETAILS.md
│
├── UpiTracker/                        # React Native Mobile App
│   ├── App.tsx                        # Root component
│   ├── index.js                       # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── babel.config.js
│   ├── metro.config.js
│   ├── jest.config.js
│   ├── app.json
│   │
│   ├── src/
│   │   ├── api/
│   │   │   └── client.ts              # Axios configuration
│   │   ├── components/
│   │   │   ├── TransactionCard.tsx     # Transaction list item
│   │   │   ├── SummaryChart.tsx        # Bar & pie chart component
│   │   │   ├── FilterBar.tsx           # Category filter chips
│   │   │   └── InsightCard.tsx         # Spending insight bullets
│   │   ├── native/
│   │   │   ├── SmsReceiverNative.ts    # SMS bridge TypeScript wrapper
│   │   │   └── UpiParserNative.ts      # UPI parser bridge
│   │   ├── navigation/
│   │   │   ├── AppNavigator.tsx        # Root navigator
│   │   │   └── TabNavigator.tsx        # Bottom tab navigator
│   │   ├── screens/
│   │   │   ├── PermissionsScreen.tsx   # First-launch onboarding
│   │   │   ├── HomeScreen.tsx          # Dashboard with charts
│   │   │   ├── TransactionsScreen.tsx  # Filterable transaction list
│   │   │   └── SettingsScreen.tsx      # App settings
│   │   ├── services/
│   │   │   ├── storage.ts              # AsyncStorage wrapper
│   │   │   ├── sync.ts                 # Backend sync service
│   │   │   └── permissions.ts          # Permission handler
│   │   ├── store/
│   │   │   └── useTransactionStore.ts  # Zustand global store
│   │   ├── types/
│   │   │   ├── transaction.ts          # Transaction TypeScript types
│   │   │   └── navigation.ts           # Navigation type definitions
│   │   └── utils/
│   │       ├── parser.ts               # SMS text parser
│   │       ├── categorizer.ts          # Category keyword matcher
│   │       ├── formatter.ts            # Date/amount formatting
│   │       └── insights.ts             # Insight generation
│   │
│   ├── android/
│   │   └── app/src/main/
│   │       ├── AndroidManifest.xml     # SMS/notification permissions
│   │       └── java/com/upitracker/
│   │           ├── MainActivity.kt
│   │           ├── MainApplication.kt
│   │           ├── SmsReceiverModule.kt
│   │           ├── UpiParserModule.kt
│   │           └── UpiTrackerPackage.kt
│   │
│   └── __tests__/                     # Jest tests
│
├── backend/                            # FastAPI Backend
│   ├── requirements.txt                # Python dependencies
│   ├── app/
│   │   ├── main.py                     # FastAPI entry point
│   │   ├── config.py                   # Settings (pydantic-settings)
│   │   ├── database.py                 # MongoDB connection
│   │   ├── models/
│   │   │   └── transaction.py          # Beanie document model
│   │   ├── routes/
│   │   │   ├── transactions.py         # CRUD endpoints
│   │   │   └── summary.py              # Summary & sync endpoints
│   │   ├── schemas/
│   │   │   ├── transaction.py          # Pydantic schemas
│   │   │   └── summary.py              # Summary schemas
│   │   └── services/
│   │       ├── categorizer.py          # Backend categorization
│   │       └── insights.py             # Insight generation
│   └── tests/                          # Backend tests
│
└── package.json                        # Report generation dependencies
```

---

## Prerequisites

- **Node.js** >= 22.11.0
- **Python** 3.11+
- **MongoDB** (local instance or MongoDB Atlas)
- **Android Studio** with Android SDK (API 34+)
- **JDK** 17+
- A physical Android device or emulator for testing SMS capture

---

## Getting Started

### Backend Setup

```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create and activate a virtual environment
python -m venv venv

# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Configure environment variables
# Create a .env file in the backend/ directory:
#   MONGODB_URL=mongodb://localhost:27017
#   DATABASE_NAME=upi_tracker

# 5. Start the server (with auto-reload for development)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 6. Verify the server is running
# Visit http://localhost:8000/health
# API docs available at http://localhost:8000/docs
```

### Mobile App Setup

```bash
# 1. Navigate to the mobile app directory
cd UpiTracker

# 2. Install JavaScript dependencies
npm install

# 3. Update the API base URL in src/api/client.ts
# For Android emulator:  http://10.0.2.2:8000
# For physical device:   http://<your-local-ip>:8000

# 4. Run on Android emulator
npx react-native run-android

# 5. Start the Metro bundler (in a separate terminal)
npx react-native start
```

### Android Native Module Configuration

After the initial Android build completes, apply these changes:

**1. Add permissions** to `android/app/src/main/AndroidManifest.xml` (before `<application>`):

```xml
<uses-permission android:name="android.permission.RECEIVE_SMS" />
<uses-permission android:name="android.permission.READ_SMS" />
<uses-permission android:name="android.permission.INTERNET" />
```

**2. Register the SMS receiver and notification listener** (inside `<application>`):

```xml
<receiver android:name="com.upitracker.SmsBroadcastReceiver"
    android:exported="true"
    android:permission="android.permission.BROADCAST_SMS">
    <intent-filter android:priority="999">
        <action android:name="android.provider.Telephony.SMS_RECEIVED" />
    </intent-filter>
</receiver>

<service
    android:name="com.upitracker.UpiNotificationListenerService"
    android:exported="false"
    android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE">
    <intent-filter>
        <action android:name="android.service.notification.NotificationListenerService" />
    </intent-filter>
</service>
```

**3. Register the native package** in `MainApplication.kt`:

```kotlin
import com.upitracker.UpiTrackerPackage

// Inside getPackages():
packages.add(UpiTrackerPackage())
```

**4. First-launch permissions flow:**
- On first launch, a permissions screen guides you through setup
- Tap **Allow SMS Access** and grant the system permission
- Tap **Allow Notification Access**, enable "UPI Expense Tracker" in system settings, then return to the app
- Once granted, the app automatically starts listening for UPI transactions

---

## How It Works

1. **SMS Capture** — An Android `BroadcastReceiver` intercepts incoming SMS, filters for UPI/bank keywords ("UPI", "debited", "Rs"), extracts transaction details using regex, and passes them to React Native via a native bridge.

2. **Notification Capture** — A `NotificationListenerService` captures payment confirmations from GPay, PhonePe, and Paytm in real time.

3. **Parsing** — Kotlin native modules use regex patterns to extract the amount (`Rs.123.45`, `INR 123.45`), receiver name, date, and source bank from SMS/notification text.

4. **Categorization** — The receiver name is matched against keyword dictionaries to automatically assign a category (e.g., "Swiggy" -> Food, "Uber" -> Travel).

5. **Local Storage** — All transactions are stored in `AsyncStorage` on the device for offline access and instant loading.

6. **Cloud Sync** — Tapping "Sync" on the dashboard uploads unsynced transactions to the MongoDB backend via a batch API call.

7. **Analytics** — The dashboard displays bar charts (7-day spending trend), pie charts (category distribution), and AI-generated spending insights.

---

## API Endpoints

| Method | Endpoint | Description | Query Params / Body |
|---|---|---|---|
| `GET` | `/health` | Health check | — |
| `POST` | `/api/transactions` | Create a transaction | Transaction JSON body |
| `GET` | `/api/transactions` | List transactions | `start_date`, `end_date`, `category`, `source`, `limit`, `skip` |
| `GET` | `/api/transactions/{id}` | Get single transaction | — |
| `DELETE` | `/api/transactions/{id}` | Delete a transaction | — |
| `GET` | `/api/summary` | Monthly summary with insights | `month`, `year` |
| `POST` | `/api/summary/sync/batch` | Batch sync transactions | Array of transaction objects |

---

## Supported Apps & Banks

| App / Bank | Detection Method | Keywords |
|---|---|---|
| Google Pay | SMS + Notification | "Google Pay", "GPay" |
| PhonePe | SMS + Notification | "PhonePe" |
| Paytm | SMS + Notification | "Paytm" |
| HDFC Bank | SMS | "HDFC" |
| ICICI Bank | SMS | "ICICI" |
| SBI YONO | SMS | "SBI", "YONO" |
| Axis Bank | SMS | "Axis" |

Any bank sending standard UPI debit SMS is supported.

---

## Expense Categories

| Category | Keywords |
|---|---|
| **Food** | swiggy, zomato, dominos, pizza hut, kfc, mcdonalds, restaurant, cafe, foodpanda, uber eats |
| **Travel** | uber, ola, rapido, metro, railways, irctc, fuel, petrol, diesel, indianoil, hp, bharat petroleum |
| **Shopping** | amazon, flipkart, myntra, ajio, bigbasket, grofers, jiomart, dmart, reliance digital |
| **Bills** | electricity, water, gas, internet, broadband, airtel, jio, vodafone, idea, mobile recharge |
| **Entertainment** | netflix, amazon prime, spotify, youtube premium, hotstar, zee5, sonyliv |
| **Others** | Default fallback for unmatched transactions |

---

## Screens

| Screen | Description |
|---|---|
| **PermissionsScreen** | First-launch onboarding with SMS and notification permission requests |
| **HomeScreen** | Dashboard showing monthly total, 7-day bar chart, category pie chart, insights, and sync button |
| **TransactionsScreen** | Filterable list of all transactions with category filter chips and delete support |
| **SettingsScreen** | App configuration, permission status, data statistics, and data clearing |

---

## Testing

### Mobile Tests (Jest)

```bash
cd UpiTracker
npm test
```

### Backend Tests (pytest)

```bash
cd backend
pytest
```

### Manual Testing

1. Start the backend: `uvicorn app.main:app --reload`
2. Run the mobile app: `npx react-native run-android`
3. Send a test UPI SMS to the emulator (via Android Studio emulator console or `adb emu sms send`)
4. Verify the transaction appears on the dashboard
5. Tap "Sync" to upload to MongoDB
6. Check `http://localhost:8000/docs` for API responses

---

## Future Enhancements

- **Budget Setting** — Monthly budget limits with overspending alerts
- **Recurring Detection** — Identify and flag subscription payments
- **Data Export** — CSV and PDF export of transaction history
- **Multi-language** — Hindi and regional language support
- **Home Screen Widget** — Quick-view widget for recent spending
- **iOS Support** — Extend to iOS using equivalent native modules
- **Authentication** — JWT-based user login for data isolation
- **Encryption** — Secure local storage for sensitive data
- **CI/CD Pipeline** — Automated builds and deployment

---

## License

This project is developed for educational and demonstration purposes.
