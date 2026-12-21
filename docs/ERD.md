# BREWPOINT Entity Relationship Diagram — Role-Based Access

```mermaid
erDiagram
  USER ||--o{ CUSTOMER_ORDER : places
  CUSTOMER_ORDER ||--|{ ORDER_ITEM : contains
  PRODUCT ||--o{ ORDER_ITEM : appears_in

  USER {
    int id PK
    string name
    string email UK
    string passwordHash
    enum role "ADMIN or USER"
    datetime createdAt
    datetime updatedAt
  }
  PRODUCT {
    int id PK
    string name
    string description
    string category
    string size
    decimal price
    string imageUrl
    boolean isAvailable
    datetime createdAt
    datetime updatedAt
  }
  CUSTOMER_ORDER {
    int id PK
    int userId FK
    string orderNumber UK
    string customerName
    string customerNote
    enum status
    decimal total
    datetime createdAt
    datetime updatedAt
  }
  ORDER_ITEM {
    int id PK
    int orderId FK
    int productId FK
    int quantity
    decimal unitPrice
    decimal subtotal
  }
```

## Roles and access separation

- `USER.role = ADMIN`: administrator account. Can access the admin dashboard, manage products, view/manage all orders, update order statuses, and view reports.
- `USER.role = USER`: customer account. Can browse available products, create preorders, and view only their own order history.
- Both account types are stored in the `USER` table and distinguished by the `role` enum. This is intentional: administrator and customer accounts share the same authentication fields, while authorization rules determine what each role can access. Do not create a second admin table unless the project requires different admin-only profile fields.
- `CUSTOMER_ORDER.userId` identifies the account that placed an order. It is nullable so historical orders created before accounts were introduced can remain in the database. A user's orders are set to `NULL` if that user is deleted.
- One user can place many orders. Each order contains one or more order items. Each order item references one product. Historical `unitPrice` and `subtotal` preserve the price at the time of ordering.

## Important security note

The role is assigned by the server. Public registration always creates `USER`; the client cannot submit `ADMIN` to gain administrator access. Create or promote administrator accounts only through the trusted seed/admin process. Passwords are stored as bcrypt hashes, never as plain text.
