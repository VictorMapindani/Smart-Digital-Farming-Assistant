# TecnicalDocumentation

## 1. System Overview
AgriSphere is a React Native mobile system for potato farmers and agro-dealers. It integrates:
- Firebase Authentication + Firestore + Storage + Messaging
- On-device TensorFlow Lite disease detection (`potato_model.tflite`)
- Optional OpenAI-assisted leaf validation and recommendation generation
- Geolocation dealer matching (Haversine distance)
- Offline queue and deferred sync for scan uploads

Primary user roles:
- Farmer
- Dealer

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  subgraph MobileApp[React Native Mobile App]
    UI[UI Screens\nFarmer + Dealer]
    Ctx[Auth Context]
    Svc[Domain Services]
    AI[On-device TFLite Inference]
    OfflineQ[Offline Sync Queue]
  end

  subgraph Firebase[Firebase Backend]
    Auth[Firebase Auth]
    FS[(Firestore)]
    ST[(Firebase Storage)]
    MSG[Firebase Messaging]
  end

  subgraph External[External AI]
    OAI[OpenAI API]
  end

  UI --> Ctx
  UI --> Svc
  Svc --> FS
  Svc --> ST
  Ctx --> Auth
  Svc --> MSG
  Svc --> AI
  Svc --> OfflineQ
  OfflineQ --> ST
  OfflineQ --> FS
  Svc -. optional .-> OAI
```

---

## 3. Module Breakdown

### 3.1 Core App Layer
- `src/App.tsx`
  - App bootstrapping
  - React Native Paper theme configuration
  - Notification initialization
  - Offline sync initialization

### 3.2 Authentication + User State
- `src/context/AuthContext.tsx`
  - Auth session state
  - login/register/logout
  - `refreshUser()` for onboarding/profile updates
- `src/services/authService.ts`
  - Register/Login/Logout
  - Current user fetch
  - Dealer profile onboarding completion (`updateDealerProfile`)

### 3.3 Farmer Services
- `fieldService.ts` — field CRUD
- `advisoryService.ts` — stage computation + advisory generation + read status
- `scanService.ts` — scan persistence + storage upload + stats
- `diseaseDetectionService.ts` — image preprocessing + TFLite inference + recommendation fallback
- `offlineSyncService.ts` — pending scan queue with auto/manual synchronization

### 3.4 Dealer Services
- `dealerService.ts` — warehouses, products, nearby dealer lookup
- `ratingService.ts` — mutual rating + aggregate rating update

### 3.5 Notification Service
- `notificationService.ts`
  - FCM permission
  - token retrieval
  - foreground/background handlers

---

## 4. Data Flow Diagrams (DFD)

## 4.1 DFD Level 0 (Context)
```mermaid
flowchart TB
  Farmer[Farmer]
  Dealer[Dealer]
  System[AgriSphere System]
  Firebase[(Firebase Services)]
  OpenAI[(OpenAI API)]

  Farmer -->|fields, scans, ratings| System
  Dealer -->|warehouse, products, ratings| System
  System -->|auth, data, files, notifications| Firebase
  System -->|optional recommendation request| OpenAI
  System -->|alerts, recommendations, insights| Farmer
  System -->|dashboard, ratings, inventory view| Dealer
```

## 4.2 DFD Level 1 (Farmer Scan + Advisory)
```mermaid
flowchart LR
  U[Farmer] -->|capture/upload leaf| P1[Detect Disease]
  P1 -->|image preprocess| P2[TFLite Inference]
  P2 -->|class + confidence| P3[Recommendation Builder]
  P3 -->|save scan| D1[(scans collection)]
  P3 -->|upload image| D2[(Storage: scans/*)]
  P3 -. optional .-> OAI[(OpenAI)]

  U -->|add/update field| P4[Field Management]
  P4 --> D3[(fields collection)]

  D3 --> P5[Crop Stage Engine]
  P5 -->|new advisory| D4[(advisories collection)]
  D4 --> U
```

## 4.3 DFD Level 1 (Dealer Operations)
```mermaid
flowchart LR
  D[Dealer] -->|warehouse details| P1[Warehouse Management]
  P1 --> W[(warehouses collection)]

  D -->|product details| P2[Product Management]
  P2 --> P[(products collection)]

  F[Farmer] -->|dealer search| P3[Dealer Finder]
  W --> P3
  P --> P3
  P3 --> F

  F -->|rate dealer| P4[Ratings Engine]
  D -->|rate farmer| P4
  P4 --> R[(ratings collection)]
  P4 --> U[(users collection: rating aggregate)]
```

---

## 5. Use Case Diagram
```mermaid
flowchart TB
  Farmer([Farmer])
  Dealer([Dealer])

  UC1((Register/Login))
  UC2((Manage Fields))
  UC3((Detect Disease))
  UC4((View Scan History))
  UC5((View Stage Advisories))
  UC6((Find Nearby Dealers))
  UC7((Rate Dealer))
  UC8((View Farmer Dashboard))

  UC9((Complete Dealer Onboarding))
  UC10((Manage Warehouses))
  UC11((Manage Products))
  UC12((View Dealer Dashboard))
  UC13((Rate Farmer))

  Farmer --> UC1
  Farmer --> UC2
  Farmer --> UC3
  Farmer --> UC4
  Farmer --> UC5
  Farmer --> UC6
  Farmer --> UC7
  Farmer --> UC8

  Dealer --> UC1
  Dealer --> UC9
  Dealer --> UC10
  Dealer --> UC11
  Dealer --> UC12
  Dealer --> UC13
```

---

## 6. ERD (Entity Relationship Diagram)
```mermaid
erDiagram
  USERS ||--o{ FIELDS : owns
  USERS ||--o{ WAREHOUSES : owns
  USERS ||--o{ PRODUCTS : lists
  USERS ||--o{ SCANS : creates
  USERS ||--o{ RATINGS : receives
  USERS ||--o{ RATINGS : gives

  FIELDS ||--o{ ADVISORIES : generates
  WAREHOUSES ||--o{ PRODUCTS : stores

  USERS {
    string id PK
    string email
    string name
    string userType
    string phone
    date createdAt
    number rating
    number totalRatings
    boolean profileCompleted
    object dealerProfile
  }

  FIELDS {
    string id PK
    string farmerId FK
    string name
    string variety
    date plantingDate
    number area
    object location
    date createdAt
  }

  ADVISORIES {
    string id PK
    string fieldId FK
    string stage
    string title
    string message
    string variety
    number daysSincePlanting
    boolean read
    date createdAt
  }

  SCANS {
    string id PK
    string farmerId FK
    string fieldId FK
    string imageUri
    string imageUrl
    string diseaseName
    number confidence
    string advice
    object location
    date createdAt
  }

  WAREHOUSES {
    string id PK
    string dealerId FK
    string name
    object location
    string phone
    date createdAt
  }

  PRODUCTS {
    string id PK
    string dealerId FK
    string warehouseId FK
    string name
    string category
    number price
    string unit
    string description
    boolean inStock
    string image
    date createdAt
  }

  RATINGS {
    string id PK
    string fromUserId FK
    string toUserId FK
    number rating
    string comment
    date createdAt
  }
```

---

## 7. Database Design (Firestore + Storage)

## 7.1 Firestore Collections

### `users`
- Document key: `uid` from Firebase Auth
- Fields:
  - `email`, `name`, `userType`, `phone?`
  - `createdAt`
  - `rating`, `totalRatings`
  - `profileCompleted` (dealer onboarding gate)
  - `dealerProfile?`:
    - `businessName`, `description`, `location { latitude, longitude, address? }`

### `fields`
- One-to-many from user(farmer)
- Fields:
  - `farmerId`, `name`, `variety`, `plantingDate`, `area?`, `location`, `createdAt`

### `advisories`
- One-to-many from field
- Fields:
  - `fieldId`, `stage`, `title`, `message`, `variety`, `daysSincePlanting`, `read`, `createdAt`

### `scans`
- One-to-many from user(farmer)
- Fields:
  - `farmerId`, `fieldId?`, `imageUri` (download URL), `imageUrl?`, `diseaseName`, `confidence`, `advice`, `location?`, `createdAt`

### `warehouses`
- One-to-many from user(dealer)
- Fields:
  - `dealerId`, `name`, `location`, `phone?`, `createdAt`

### `products`
- One-to-many from dealer and warehouse
- Fields:
  - `dealerId`, `warehouseId`, `name`, `category`, `price`, `unit`, `description?`, `inStock`, `image?`, `createdAt`

### `ratings`
- Cross-user relationship
- Fields:
  - `fromUserId`, `toUserId`, `rating (1-5)`, `comment?`, `createdAt`

## 7.2 Storage Layout
- Firebase Storage path:
  - `scans/{timestamp}_{farmerId}.jpg`

## 7.3 Local Offline Queue
- AsyncStorage key:
  - `@agrisphere_pending_scans`
- Payload:
  - scan data + `queuedAt`
- Sync behavior:
  - auto-sync when connectivity module available + online
  - manual sync from Scan History banner

---

## 8. Key Functional Flows

## 8.1 Disease Detection Flow
1. User captures/selects image.
2. (Optional) OpenAI validates potato leaf image.
3. Image resized and converted to tensor.
4. TFLite model infers disease probabilities.
5. Top class + confidence selected.
6. Advice from OpenAI if available, otherwise static fallback.
7. Scan saved to Storage + Firestore (or queued offline).

## 8.2 Advisory Generation Flow
1. Farmer creates field with planting date + variety.
2. Stage engine computes `daysSincePlanting`.
3. Advisory content selected from stage templates.
4. Advisory written to `advisories`.
5. UI shows advisories globally or per selected field.

## 8.3 Dealer Onboarding Flow
1. Dealer registers.
2. `profileCompleted = false`.
3. App routes dealer to onboarding screen.
4. Dealer submits business profile + location.
5. `profileCompleted = true` and dealer tabs unlocked.

---

## 9. API / Service Contracts (Internal)

- `authService.register/login/logout/getCurrentUser/updateDealerProfile`
- `fieldService.create/get/update/delete`
- `advisoryService.getCurrentStage/generate/getByField/checkAndCreate/markAsRead`
- `scanService.saveScan/getScansByFarmer/getScanStatistics`
- `offlineSyncService.enqueuePendingScan/syncPendingScans/getPendingScanCount`
- `dealerService.createWarehouse/getWarehousesByDealer/findNearbyDealers/createProduct/getProductsBy*`
- `ratingService.submitRating/getRatingsForUser/updateUserRating/hasRated`

---

## 10. Non-Functional Design Notes

- **Performance**
  - Inference on-device to reduce API latency.
  - Memory sorting used to avoid Firestore composite index dependency.

- **Reliability**
  - Offline queue for scans prevents data loss when network is unavailable.
  - Graceful fallback when optional native modules or OpenAI config are unavailable.

- **Security**
  - Firebase Auth-backed identity.
  - Firestore/Storage access controlled by security rules (recommended).
  - API keys should be externalized from source and rotated for production.

- **Maintainability**
  - Service-oriented code structure.
  - Shared type contracts in `src/types/index.ts`.

---

## 11. Recommended Firestore Indexes (Optional, if you switch back to `orderBy`)
Current code avoids composite index requirements by sorting in memory. If future optimization needs server-side sorting + filtering, define composite indexes for:
- `advisories(fieldId ASC, createdAt DESC)`
- `ratings(toUserId ASC, createdAt DESC)`
- any multi-filter + order patterns introduced later

---

## 12. Deployment / Environment Notes
- Android primary support.
- Required native capabilities:
  - Camera
  - Location services
  - Firebase modules
- Optional native module:
  - NetInfo (auto sync listener); app includes fallback when unavailable.

---