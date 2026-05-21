# Auto UPI Expense Tracker - Detailed Project Report

## 1. Project Overview

### 1.1 Project Title
**Auto UPI Expense Tracker**

### 1.2 Problem Statement
In the digital payment era, UPI (Unified Payments Interface) has become the primary payment method in India. Users make numerous small transactions daily through apps like Google Pay, PhonePe, Paytm, etc. Tracking these expenses manually is tedious and often neglected, leading to poor financial awareness and budget management.

### 1.3 Solution Overview
An automated expense tracking system that:
- Automatically captures UPI transaction details from SMS notifications sent by banks and payment apps
- Parses transaction information (amount, receiver, date, bank/source)
- Categorizes spending automatically into predefined categories
- Provides visual analytics and spending insights
- Stores data locally with cloud sync capabilities

### 1.4 Target Users
- Indian smartphone users who primarily use UPI for daily transactions
- Users seeking automated expense tracking without manual entry
- Individuals wanting financial insights and spending pattern analysis

---

## 2. Project Objectives

### 2.1 Primary Objectives
1. **Automation**: Eliminate manual expense entry by capturing transactions automatically from SMS
2. **Real-time Tracking**: Process transactions immediately when SMS is received
3. **Intelligent Categorization**: Automatically classify expenses based on receiver keywords
4. **Visual Analytics**: Provide charts and insights for better financial awareness
5. **Offline Capability**: Store data locally with optional cloud sync

### 2.2 Secondary Objectives
1. Cross-platform mobile application (Android-focused initially)
2. Scalable backend infrastructure for data persistence
3. Privacy-conscious design with local-first storage
4. User-friendly interface with minimal friction

---

## 3. System Architecture

### 3.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         MOBILE APPLICATION                          │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    React Native Layer                        │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │   │
│  │  │ Screens  │  │Components│  │  Store   │  │   API    │    │   │
│  │  │  (UI)    │──│  (UI)    │──│(Zustand) │──│(Axios)   │    │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │   │
│  │       │              │              │              │         │   │
│  │       └──────────────┴──────────────┴──────────────│         │   │
│  │                                                     │         │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐         │         │   │
│  │  │ Services │  │  Utils   │  │  Native  │─────────┘         │   │
│  │  │(Storage) │  │(Parse)   │  │(TS Bridge)│                  │   │
│  │  └──────────┘  └──────────┘  └──────────┘                   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                              │                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Native Layer (Kotlin)                     │   │
│  │  ┌──────────────────┐    ┌──────────────────┐              │   │
│  │  │ SmsReceiverModule│───►│  UpiParserModule │              │   │
│  │  │ (BroadcastRecv)  │    │  (Regex Parser)  │              │   │
│  │  └──────────────────┘    └──────────────────┘              │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP (REST API)
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         BACKEND SERVER                              │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     FastAPI Layer                            │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │   │
│  │  │  Routes  │──│ Schemas  │──│ Services │──│  Models  │    │   │
│  │  │ (REST)   │  │(Pydantic)│  │(Business)│  │ (Beanie) │    │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                              │                                      │
│                              │ Motor (Async Driver)                  │
│                              ▼                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     MongoDB Database                         │   │
│  │              (Transactions Collection)                       │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.2 Component Architecture

#### Mobile Application (React Native)

| Layer | Components | Responsibility |
|-------|------------|----------------|
| **Presentation** | Screens, Components | UI rendering, user interaction |
| **State Management** | Zustand Store | Global state, transaction data, filters |
| **Business Logic** | Services, Utils | Storage, parsing, categorization, formatting |
| **Data Access** | API Client, Native Bridge | HTTP requests, native module communication |
| **Native** | Kotlin Modules | SMS interception, regex parsing |

#### Backend Server (FastAPI)

| Layer | Components | Responsibility |
|-------|------------|----------------|
| **API Layer** | Routes | HTTP endpoint handling, request/response |
| **Validation** | Schemas (Pydantic) | Input/output validation, serialization |
| **Business Logic** | Services | Categorization, insight generation |
| **Data Access** | Models (Beanie) | MongoDB document operations |

---

## 4. Technology Stack

### 4.1 Mobile Application

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| **Framework** | React Native | 0.85.3 | Cross-platform mobile development |
| **Language** | TypeScript | - | Type-safe JavaScript |
| **UI Library** | React | 19.2.3 | Component-based UI |
| **Navigation** | React Navigation | 7.x | Screen navigation (stack + tabs) |
| **State Management** | Zustand | 5.x | Lightweight global state |
| **HTTP Client** | Axios | - | REST API communication |
| **Charts** | react-native-chart-kit | - | Bar and pie charts |
| **Local Storage** | AsyncStorage | 2.1.0 | Offline data persistence |
| **Native Bridge** | Kotlin | - | Android native modules |
| **SVG Support** | react-native-svg | 15.10.0 | Chart rendering |

### 4.2 Backend Server

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| **Framework** | FastAPI | 0.115+ | Async REST API framework |
| **Server** | Uvicorn | - | ASGI server |
| **Language** | Python | 3.x | Backend logic |
| **Database** | MongoDB | - | Document database |
| **Driver** | Motor | - | Async MongoDB driver |
| **ODM** | Beanie | 1.27 | Object-document mapping |
| **Validation** | Pydantic | 2.x | Data validation |
| **Settings** | pydantic-settings | - | Environment configuration |

### 4.3 Development Tools

| Tool | Purpose |
|------|---------|
| Metro Bundler | React Native bundler |
| Jest | JavaScript testing |
| ESLint | Code linting |
| TypeScript Compiler | Type checking |
| Git | Version control |

---

## 5. Database Design

### 5.1 MongoDB Schema

#### Transactions Collection

```javascript
{
  "_id": ObjectId,           // Auto-generated unique identifier
  "amount": Float,           // Transaction amount in INR
  "receiver": String,        // Receiver name/merchant
  "category": String,        // Expense category
  "date": DateTime,          // Transaction timestamp
  "source": String,          // "SMS" or "Notification"
  "raw_text": String,        // Original SMS/notification text
  "bank_app": String,        // Source bank/app name
  "synced_at": DateTime      // Sync timestamp (optional)
}

// Indexes
- date (ascending) - for date-range queries
- category (ascending) - for category filters
```

### 5.2 Local Storage Schema (AsyncStorage)

```javascript
// Key: @upi_tracker_transactions
// Value: JSON array of Transaction objects
[
  {
    "id": "local_uuid",
    "amount": 150.00,
    "receiver": "Swiggy",
    "category": "Food",
    "date": "2025-05-20T14:30:00Z",
    "source": "SMS",
    "raw_text": "...",
    "bank_app": "HDFC",
    "synced": false
  }
]

// Key: @upi_tracker_synced_ids
// Value: JSON array of synced transaction IDs

// Key: @upi_tracker_permissions_checked
// Value: Boolean (true/false)
```

---

## 6. API Design

### 6.1 REST API Endpoints

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| `GET` | `/health` | Health check | None | `{status: "ok"}` |
| `POST` | `/api/transactions` | Create transaction | Transaction JSON | Created transaction |
| `GET` | `/api/transactions` | List transactions | Query params | Array of transactions |
| `GET` | `/api/transactions/{id}` | Get single transaction | None | Transaction object |
| `DELETE` | `/api/transactions/{id}` | Delete transaction | None | Success message |
| `GET` | `/api/summary` | Monthly summary | month, year params | Summary statistics |
| `POST` | `/api/summary/sync/batch` | Batch sync | Array of transactions | Sync status |

### 6.2 Query Parameters (GET /api/transactions)

| Parameter | Type | Description |
|-----------|------|-------------|
| `start_date` | Date | Filter start date |
| `end_date` | Date | Filter end date |
| `category` | String | Filter by category |
| `source` | String | Filter by source (SMS/Notification) |
| `limit` | Integer | Pagination limit |
| `skip` | Integer | Pagination offset |

### 6.3 Response Formats

#### Transaction Response
```json
{
  "id": "uuid",
  "amount": 250.00,
  "receiver": "Amazon",
  "category": "Shopping",
  "date": "2025-05-20T10:30:00Z",
  "source": "SMS",
  "bank_app": "ICICI"
}
```

#### Monthly Summary Response
```json
{
  "total_amount": 5000.00,
  "total_transactions": 25,
  "category_breakdown": {
    "Food": 1500.00,
    "Travel": 800.00,
    "Shopping": 2000.00,
    "Bills": 500.00,
    "Entertainment": 200.00,
    "Others": 0.00
  },
  "daily_average": 166.67,
  "top_category": "Shopping",
  "insights": ["..."]
}
```

---

## 7. Core Features Implementation

### 7.1 SMS Capture Module

#### Android BroadcastReceiver (Kotlin)
```kotlin
// File: SmsReceiverModule.kt
// Purpose: Intercept incoming SMS messages

class SmsReceiverModule : BroadcastReceiver() {
    // Registers SMS_RECEIVED intent filter
    // Extracts SMS body and sender
    // Filters for bank/UPI messages (contains keywords like "UPI", "debited", "Rs")
    // Sends parsed data to React Native via event emitter
}
```

#### React Native Bridge
```typescript
// File: src/native/SmsReceiverNative.ts
// Purpose: TypeScript wrapper for native module

interface SmsReceiverNative {
    startListening(): Promise<void>;
    stopListening(): Promise<void>;
    addListener(callback: (message: SmsMessage) => void): void;
}
```

### 7.2 UPI Transaction Parser

#### Regex Patterns (Kotlin)
```kotlin
// File: UpiParserModule.kt
// Extracts from SMS text:

// Amount pattern: "Rs.123.45" or "INR 123.45"
// Receiver pattern: "to VPA" or "to Name"
// Date pattern: ISO format or relative
// Bank pattern: "HDFC Bank", "ICICI", etc.
```

#### Parser Implementation
```typescript
// File: src/utils/parser.ts
// Purpose: TypeScript parsing utilities

function parseUpiMessage(text: string): Transaction {
    // Regex patterns for amount extraction
    // Receiver name identification
    // Date parsing with fallback
    // Bank/source detection
}
```

### 7.3 Automatic Categorization

#### Category Keywords
```typescript
// File: src/utils/categorizer.ts

const CATEGORY_KEYWORDS = {
    Food: ['swiggy', 'zomato', 'dominos', 'pizza', 'restaurant', 'cafe', 'food'],
    Travel: ['uber', 'ola', 'rapido', 'metro', 'fuel', 'petrol', 'railway'],
    Shopping: ['amazon', 'flipkart', 'myntra', 'ajio', 'bigbasket', 'grocery'],
    Bills: ['electricity', 'water', 'gas', 'internet', 'mobile', 'recharge'],
    Entertainment: ['netflix', 'spotify', 'youtube', 'prime', 'hotstar', 'movie'],
    Others: [] // Default fallback
};

function categorizeTransaction(receiver: string): string {
    // Match receiver against keywords
    // Return appropriate category
}
```

### 7.4 Data Visualization

#### Bar Chart (7-Day Spending)
```typescript
// File: src/components/SummaryChart.tsx

<BarChart
    data={{
        labels: last7Days,
        datasets: [{ data: dailyTotals }]
    }}
    // Shows daily spending trend
/>
```

#### Pie Chart (Category Distribution)
```typescript
<PieChart
    data={categoryData.map(cat => ({
        name: cat.name,
        amount: cat.total,
        color: categoryColors[cat.name]
    }))}
    // Shows spending by category
/>
```

### 7.5 Insight Generation

#### Backend Insight Logic
```python
# File: backend/app/services/insights.py

def generate_insights(transactions: List[Transaction]) -> List[str]:
    insights = []
    
    # High spending alert
    if total > budget_threshold:
        insights.append(f"High spending this month: Rs.{total}")
    
    # Top category
    insights.append(f"Most spending in {top_category}")
    
    # Frequency analysis
    if transaction_count > daily_limit:
        insights.append(f"{transaction_count} transactions this month")
    
    # Category-specific alerts
    # ...
    
    return insights
```

---

## 8. User Interface Design

### 8.1 Screen Structure

| Screen | Purpose | Key Components |
|--------|---------|----------------|
| **PermissionsScreen** | First-launch onboarding | Permission request UI, explanation text |
| **HomeScreen** | Dashboard/overview | Monthly total card, charts, insights, sync button |
| **TransactionsScreen** | Transaction list | Filterable list, summary strip, delete action |
| **SettingsScreen** | App settings | Permission toggles, data stats, clear data, app list |

### 8.2 Navigation Flow

```
App Launch
    │
    ├──► First Launch? ──► PermissionsScreen
    │                              │
    │                              ▼ (Permission Granted)
    │                         Bottom Tab Navigator
    │                              │
    └──────────────────────────────│
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
                    ▼              ▼              ▼
              Home Tab    Transactions Tab   Settings Tab
             (Dashboard)      (List)         (Config)
```

### 8.3 Component Library

| Component | Props | Usage |
|-----------|-------|-------|
| `TransactionCard` | amount, receiver, category, date, source | Individual transaction display |
| `SummaryChart` | transactions, chartType | Bar/Pie chart visualization |
| `FilterBar` | categories, selected, onSelect | Category filter chips |
| `InsightCard` | insights | Bullet list of insights |
| `SyncButton` | onPress, syncStatus | Manual sync trigger |

---

## 9. Security Considerations

### 9.1 Current Implementation

| Aspect | Implementation |
|--------|----------------|
| **Local Storage** | AsyncStorage (unencrypted JSON) |
| **API Security** | Open CORS (`*`), no authentication |
| **SMS Access** | Runtime permission request |
| **Data Transmission** | HTTP (no encryption specified) |

### 9.2 Recommended Improvements

| Area | Recommendation |
|------|----------------|
| **Authentication** | Add JWT-based user authentication |
| **CORS** | Restrict to specific origins |
| **Data Encryption** | Encrypt local storage, use HTTPS |
| **PII Handling** | Don't store raw SMS text, anonymize receiver names |
| **Input Validation** | Server-side validation for all inputs |

---

## 10. Project Structure

### 10.1 Directory Layout

```
D:\kd-project\
│
├── README.md                          # Setup instructions
├── PROJECT_REPORT_DETAILS.md          # This detailed report
│
├── UpiTracker/                        # React Native Mobile App
│   ├── App.tsx                        # Root component
│   ├── index.js                       # Entry point
│   ├── package.json                   # Dependencies
│   ├── metro.config.js                # Bundler config
│   ├── tsconfig.json                  # TypeScript config
│   ├── babel.config.js                # Babel config
│   ├── jest.config.js                 # Test config
│   ├── app.json                       # App metadata
│   │
│   ├── src/                           # Source code
│   │   ├── api/                       # HTTP layer
│   │   │   └── client.ts              # Axios configuration
│   │   │
│   │   ├── components/                # Reusable UI
│   │   │   ├── TransactionCard.tsx
│   │   │   ├── SummaryChart.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   └── InsightCard.tsx
│   │   │
│   │   ├── native/                    # Native bridge
│   │   │   └ SmsReceiverNative.ts
│   │   │   └ UpiParserNative.ts
│   │   │
│   │   ├── navigation/                # Navigation setup
│   │   │   └ AppNavigator.tsx
│   │   │   └ TabNavigator.tsx
│   │   │
│   │   ├── screens/                   # Main screens
│   │   │   ├── PermissionsScreen.tsx
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── TransactionsScreen.tsx
│   │   │   └ SettingsScreen.tsx
│   │   │
│   │   ├── services/                  # Business logic
│   │   │   ├── storage.ts             # AsyncStorage wrapper
│   │   │   ├── sync.ts                # Sync service
│   │   │   └ permissions.ts           # Permission handler
│   │   │
│   │   ├── store/                     # State management
│   │   │   └ useTransactionStore.ts   # Zustand store
│   │   │
│   │   ├── types/                     # TypeScript types
│   │   │   └ transaction.ts
│   │   │   └ navigation.ts
│   │   │
│   │   └── utils/                     # Utilities
│   │       ├── parser.ts              # SMS parser
│   │       ├── categorizer.ts         # Category logic
│   │       ├── formatter.ts           # Date/amount formatting
│   │       └ insights.ts              # Insight generation
│   │
│   ├── android/                       # Android native code
│   │   └── app/src/main/
│   │       ├── AndroidManifest.xml    # Permissions
│   │       └── java/com/upitracker/
│   │           ├── MainActivity.kt
│   │           ├── MainApplication.kt
│   │           ├── SmsReceiverModule.kt
│   │           ├── UpiParserModule.kt
│   │           └ UpiTrackerPackage.kt
│   │
│   └── __tests__/                     # Jest tests
│
├── backend/                           # FastAPI Backend
│   ├── app/
│   │   ├── main.py                    # Entry point
│   │   ├── config.py                  # Settings
│   │   ├── database.py                # MongoDB connection
│   │   │
│   │   ├── models/                    # Beanie models
│   │   │   └ transaction.py
│   │   │
│   │   ├── routes/                    # API routes
│   │   │   ├── transactions.py
│   │   │   └ summary.py
│   │   │
│   │   ├── schemas/                   # Pydantic schemas
│   │   │   ├── transaction.py
│   │   │   └ summary.py
│   │   │
│   │   └── services/                  # Business logic
│   │       ├── categorizer.py
│   │       └ insights.py
│   │
│   ├── requirements.txt               # Dependencies
│   ├── .env                           # Environment config
│   └── tests/                         # Backend tests
│
└── (build artifacts, node_modules, etc.)
```

---

## 11. Development Workflow

### 11.1 Mobile App Setup

```bash
# Install dependencies
cd UpiTracker
npm install

# Run on Android
npm run android

# Run Metro bundler
npm start

# Build release APK
cd android
./gradlew assembleRelease
```

### 11.2 Backend Setup

```bash
# Install dependencies
cd backend
pip install -r requirements.txt

# Configure environment
# Edit .env file:
# MONGODB_URL=mongodb://localhost:27017
# DATABASE_NAME=upi_tracker

# Run server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 11.3 Development Commands

| Command | Purpose |
|---------|---------|
| `npm start` | Start Metro bundler |
| `npm run android` | Run on Android device/emulator |
| `npm run ios` | Run on iOS (not configured) |
| `npm test` | Run Jest tests |
| `npm run lint` | Run ESLint |
| `uvicorn app.main:app --reload` | Start backend with auto-reload |

---

## 12. Testing Strategy

### 12.1 Mobile Testing

| Type | Framework | Coverage |
|------|-----------|----------|
| **Unit Tests** | Jest | Utils, parser, categorizer |
| **Component Tests** | Jest + React Test Renderer | UI components |
| **Integration Tests** | Detox (potential) | Screen flows |

### 12.2 Backend Testing

| Type | Framework | Coverage |
|------|-----------|----------|
| **Unit Tests** | pytest | Services, categorizer |
| **API Tests** | pytest + httpx | Route handlers |
| **Integration Tests** | pytest + test MongoDB | Full flow |

---

## 13. Future Enhancements

### 13.1 Planned Features

| Feature | Description |
|---------|-------------|
| **Budget Setting** | Monthly budget with overspending alerts |
| **Recurring Detection** | Identify subscription payments |
| **Export Data** | CSV/PDF export functionality |
| **Multi-language** | Hindi and regional language support |
| **Widget** | Home screen widget for quick view |
| **iOS Support** | Extend to iOS platform |

### 13.2 Technical Improvements

| Area | Improvement |
|------|-------------|
| **Authentication** | User login, data isolation |
| **Encryption** | Secure local storage |
| **Performance** | Optimize chart rendering, lazy loading |
| **Testing** | Comprehensive test coverage |
| **CI/CD** | Automated build and deployment |

---

## 14. Conclusion

### 14.1 Summary
The Auto UPI Expense Tracker is a well-structured full-stack application combining React Native mobile development with FastAPI backend services. The architecture follows clean separation of concerns with proper layering in both frontend and backend. The use of TypeScript ensures type safety, while Zustand provides efficient state management without Redux complexity.

### 14.2 Key Achievements
1. Automated SMS-based transaction capture eliminating manual entry
2. Real-time parsing and categorization
3. Local-first storage with cloud sync capability
4. Visual analytics through charts and insights
5. Clean architecture with maintainable code structure

### 14.3 Production Readiness Assessment

| Aspect | Status | Notes |
|--------|--------|-------|
| **Core Functionality** | Ready | SMS capture, parsing, categorization working |
| **User Interface** | Ready | All screens implemented |
| **Backend API** | Ready | All endpoints functional |
| **Data Persistence** | Ready | MongoDB + AsyncStorage configured |
| **Security** | Needs Work | Authentication, encryption required |
| **Testing** | Partial | Basic tests, needs expansion |
| **Documentation** | Good | README and this report available |

### 14.4 Deployment Recommendations
1. Add authentication before public release
2. Configure production MongoDB instance
3. Set up CI/CD pipeline for automated builds
4. Implement proper CORS restrictions
5. Add comprehensive logging and monitoring
6. Conduct security audit for PII handling

---

## Appendix A: Supported UPI Apps/Banks

| App/Bank | SMS Pattern | Detection Keywords |
|----------|-------------|-------------------|
| Google Pay | Standard UPI format | "Google Pay", "GPay" |
| PhonePe | PhonePe format | "PhonePe" |
| Paytm | Paytm format | "Paytm" |
| HDFC Bank | Bank SMS format | "HDFC" |
| ICICI Bank | Bank SMS format | "ICICI" |
| SBI Yono | Bank SMS format | "SBI", "Yono" |
| Axis Bank | Bank SMS format | "Axis" |

---

## Appendix B: Category Keywords

| Category | Keywords |
|----------|----------|
| Food | swiggy, zomato, dominos, pizza hut, kfc, mcdonalds, restaurant, cafe, foodpanda, uber eats |
| Travel | uber, ola, rapido, metro, railways, irctc, fuel, petrol, diesel, indianoil, hp, Bharat petroleum |
| Shopping | amazon, flipkart, myntra, ajio, bigbasket, grofers, jiomart, dmart, reliance digital |
| Bills | electricity, water, gas, internet, broadband, airtel, jio, vodafone, idea, mobile recharge |
| Entertainment | netflix, amazon prime, spotify, youtube premium, hotstar, zee5, SonyLiv |
| Others | (default category for unmatched transactions) |

---

## Appendix C: Environment Variables

### Backend (.env)
```
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=upi_tracker
```

### Mobile (app.json)
```json
{
  "name": "UpiTracker",
  "displayName": "UPI Expense Tracker"
}
```

---

*Document generated for project report preparation*
*Date: May 20, 2026*