# PLAN-06: Shopping List Feature

## Overview
Smart shopping list system with budget tracking, store integration, price history, and family sharing capabilities.

## Database Schema

### Shopping Tables
```prisma
model ShoppingItem {
  id              String    @id @default(cuid())
  babyId          String?
  userId          String
  name            String
  brand           String?
  quantity        Int       @default(1)
  unit            String?   // pieces, packs, oz, ml
  estimatedPrice  Float?
  actualPrice     Float?
  store           String?
  storeLocation   String?
  category        ShoppingCategory
  subcategory     String?
  purchased       Boolean   @default(false)
  purchasedAt     DateTime?
  purchasedBy     String?
  recurring       Boolean   @default(false)
  recurrenceDays  Int?      // How often to repurchase
  lastPurchased   DateTime?
  barcode         String?
  productUrl      String?
  notes           String?
  priority        Priority  @default(MEDIUM)
  
  // Metadata
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  // Relations
  baby            Baby?     @relation(fields: [babyId], references: [id])
  user            User      @relation(fields: [userId], references: [id])
  purchaser       User?     @relation("Purchaser", fields: [purchasedBy], references: [id])
  priceHistory    PriceHistory[]
  photos          ShoppingPhoto[]
  
  @@index([babyId])\n  @@index([userId])
  @@index([category])
  @@index([purchased])
}

enum ShoppingCategory {
  DIAPERS
  WIPES
  FORMULA
  BABY_FOOD
  BOTTLES
  CLOTHING
  TOYS
  MEDICINE
  HYGIENE
  SAFETY
  FURNITURE
  FEEDING
  SLEEP
  TRAVEL
  OTHER
}

model PriceHistory {
  id          String   @id @default(cuid())
  itemId      String
  price       Float
  store       String
  date        DateTime
  
  item        ShoppingItem @relation(fields: [itemId], references: [id])
  
  @@index([itemId])
  @@index([date])
}

model ShoppingList {
  id          String   @id @default(cuid())
  name        String
  userId      String
  babyId      String?
  isShared    Boolean  @default(false)
  sharedWith  String[] // User IDs
  createdAt   DateTime @default(now())
  
  user        User     @relation(fields: [userId], references: [id])
  baby        Baby?    @relation(fields: [babyId], references: [id])
}

model ShoppingPhoto {
  id          String   @id @default(cuid())
  itemId      String
  url         String
  type        PhotoType
  
  item        ShoppingItem @relation(fields: [itemId], references: [id])
}

enum PhotoType {
  PRODUCT
  RECEIPT
  BARCODE
}
```

## API Endpoints

### CRUD Operations
```typescript
// Create shopping item
POST /api/babies/:babyId/shopping
{
  name: string,
  brand?: string,
  quantity: number,
  unit?: string,
  estimatedPrice?: number,
  store?: string,
  category: ShoppingCategory,
  recurring?: boolean,
  recurrenceDays?: number,
  priority?: Priority,
  notes?: string
}

// Get shopping list
GET /api/babies/:babyId/shopping
Query params:
- purchased: boolean
- category: ShoppingCategory
- store: string
- priority: Priority
- search: string

// Update shopping item
PATCH /api/shopping/:itemId

// Mark as purchased
POST /api/shopping/:itemId/purchase
{
  actualPrice?: number,
  store?: string,
  receipt?: File
}

// Delete shopping item
DELETE /api/shopping/:itemId
```

### Budget & Analytics
```typescript
// Get budget summary
GET /api/babies/:babyId/shopping/budget
Response: {
  estimatedTotal: number,
  purchasedTotal: number,
  savings: number,
  byCategory: Map<Category, Amount>,
  monthlyAverage: number
}

// Price history
GET /api/shopping/:itemId/price-history

// Store comparison
GET /api/shopping/compare-stores
Query params:
- items: string[] // Item IDs
- stores: string[]

// Spending trends
GET /api/babies/:babyId/shopping/trends
```

### Smart Features
```typescript
// Get recommendations
GET /api/babies/:babyId/shopping/recommendations
Based on:
- Purchase history
- Baby age
- Recurring patterns
- Popular items

// Barcode lookup
POST /api/shopping/barcode
{
  barcode: string
}

// Import from receipt
POST /api/shopping/import-receipt
{
  image: File
}

// Find deals
GET /api/shopping/deals
Query params:
- category: ShoppingCategory
- location: string
```

## Component Architecture

### Shopping List Component
```typescript
// components/features/shopping/ShoppingList.tsx
interface ShoppingListProps {
  babyId: string
  view?: 'list' | 'grid' | 'compact'
  groupBy?: 'category' | 'store' | 'priority'
  showPurchased?: boolean
}

export function ShoppingList({ babyId, view, groupBy, showPurchased }: ShoppingListProps) {
  // Swipe to purchase/delete
  // Inline quantity edit
  // Quick add bar
  // Budget indicator
  // Search and filter
}
```

### Budget Tracker
```typescript
// components/features/shopping/BudgetTracker.tsx
interface BudgetTrackerProps {
  babyId: string
  period?: 'week' | 'month' | 'year'
  showChart?: boolean
}

export function BudgetTracker({ babyId, period, showChart }: BudgetTrackerProps) {
  // Spending overview
  // Category breakdown
  // Trend analysis
  // Budget alerts
}
```

### Store Integration
```typescript
// components/features/shopping/StoreIntegration.tsx
interface StoreIntegrationProps {
  items: ShoppingItem[]
  onOrderPlaced?: (order: Order) => void
}

export function StoreIntegration({ items, onOrderPlaced }: StoreIntegrationProps) {
  // Amazon integration
  // Walmart integration
  // Target integration
  // Local store finder
}
```

## Business Logic

### Smart Recommendations
```typescript
// services/shopping/recommendations.ts
export class ShoppingRecommendationService {
  // Age-based recommendations
  getAgeAppropriateItems(ageInMonths: number): Item[] {
    // Diaper sizes
    // Formula stages
    // Food progression
    // Toy recommendations
  }
  
  // Replenishment predictions
  predictReplenishment(history: ShoppingItem[]): Prediction[] {
    // Calculate consumption rate
    // Predict run-out date
    // Suggest reorder quantity
  }
  
  // Deal finder
  async findDeals(items: ShoppingItem[]): Promise<Deal[]> {
    // Check multiple stores
    // Compare prices
    // Factor in coupons
    // Calculate savings
  }
}
```

### Receipt Processing
```typescript
// services/shopping/receipt-processor.ts
export class ReceiptProcessorService {
  // OCR processing
  async extractItems(image: File): Promise<ParsedReceipt> {
    // Use OCR API
    // Extract line items
    // Match to categories
    // Extract prices
  }
  
  // Item matching
  async matchToDatabase(items: ParsedItem[]): Promise<ShoppingItem[]> {
    // Fuzzy matching
    // Brand detection
    // Category assignment
  }
  
  // Price tracking
  async updatePriceHistory(receipt: ParsedReceipt): Promise<void> {
    // Store prices
    // Update averages
    // Detect trends
  }
}
```

### Inventory Management
```typescript
// services/shopping/inventory.ts
export class InventoryService {
  // Track stock levels
  async updateInventory(item: ShoppingItem, action: 'ADD' | 'USE'): Promise<void> {
    // Update quantities
    // Calculate burn rate
    // Predict depletion
  }
  
  // Low stock alerts
  async checkLowStock(babyId: string): Promise<Alert[]> {
    // Check current levels
    // Compare to minimums
    // Generate alerts
  }
  
  // Auto-reorder
  async processAutoReorders(): Promise<void> {
    // Check recurring items
    // Verify stock levels
    // Create shopping items
  }
}
```

## Integration Features

### Store APIs
```typescript
// integrations/stores/amazon.ts
export class AmazonIntegration {
  // Product search
  async searchProducts(query: string): Promise<Product[]>
  
  // Price check
  async getPrice(asin: string): Promise<PriceInfo>
  
  // Add to cart
  async addToCart(items: Item[]): Promise<CartUrl>
  
  // Subscribe & Save
  async setupSubscription(item: Item): Promise<Subscription>
}

// integrations/stores/walmart.ts
export class WalmartIntegration {
  // Similar structure for Walmart API
}

// integrations/stores/target.ts
export class TargetIntegration {
  // Similar structure for Target API
}
```

### Coupon Integration
```typescript
// integrations/coupons/coupon-service.ts
export class CouponService {
  // Find coupons
  async findCoupons(items: ShoppingItem[]): Promise<Coupon[]> {
    // Check manufacturer coupons
    // Store coupons
    // Cashback apps
  }
  
  // Apply coupons
  async applyCoupons(items: ShoppingItem[], coupons: Coupon[]): Promise<Savings> {
    // Calculate discounts
    // Stack coupons
    // Optimize usage
  }
}
```

## Sharing & Collaboration

### Family Sharing
```typescript
// Share shopping list
interface SharedList {
  listId: string
  sharedWith: User[]
  permissions: Map<UserId, Permission>
  realTimeSync: boolean
}

// Real-time updates
interface ShoppingSync {
  'item:added': (item: ShoppingItem) => void
  'item:purchased': (itemId: string, userId: string) => void
  'item:updated': (item: ShoppingItem) => void
  'item:deleted': (itemId: string) => void
}
```

## Default Shopping Lists

### Newborn Essentials
```typescript
const newbornEssentials = [
  { name: "Newborn diapers", quantity: 2, unit: "packs", category: "DIAPERS" },
  { name: "Water-based wipes", quantity: 4, unit: "packs", category: "WIPES" },
  { name: "Formula", quantity: 1, unit: "can", category: "FORMULA" },
  { name: "Bottles", quantity: 6, unit: "pieces", category: "BOTTLES" },
  { name: "Burp cloths", quantity: 8, unit: "pieces", category: "HYGIENE" },
  { name: "Onesies", quantity: 10, unit: "pieces", category: "CLOTHING" }
]
```

## Tasks

### High Priority
- [ ] Create Prisma schema for shopping
- [ ] Implement CRUD API endpoints
- [ ] Build shopping list component
- [ ] Add purchase tracking
- [ ] Create budget calculator
- [ ] Implement category organization
- [ ] Add quick add functionality
- [ ] Build search feature

### Medium Priority
- [ ] Add price history tracking
- [ ] Implement store comparison
- [ ] Create receipt scanner
- [ ] Add barcode scanning
- [ ] Build recommendations engine
- [ ] Add recurring items
- [ ] Implement sharing feature
- [ ] Create spending analytics

### Low Priority
- [ ] Add store API integrations
- [ ] Implement coupon finder
- [ ] Create inventory tracking
- [ ] Add voice shopping
- [ ] Build price alerts
- [ ] Add meal planning
- [ ] Create shopping routes
- [ ] Implement AR product view

## Performance Considerations
- Index on category and purchased status
- Cache product information
- Batch price lookups
- Lazy load images
- Paginate long lists
- Background sync for prices
- Optimize receipt processing
- CDN for product images