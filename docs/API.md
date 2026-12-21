# BREWPOINT REST API — Role-Based Version
Base URL: `http://localhost:4000/api`

All protected endpoints require `Authorization: Bearer <token>`. Tokens are issued at sign-in and expire after 12 hours.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a USER account |
| POST | `/auth/login` | Public | Sign in |
| GET | `/auth/me` | Authenticated | Current account |
| GET | `/products` | Public | Browse/search/filter products |
| GET | `/products/:id` | Public | Product details |
| POST | `/products` | ADMIN | Create product |
| PUT | `/products/:id` | ADMIN | Update product |
| DELETE | `/products/:id` | ADMIN | Delete unused product |
| GET | `/orders` | ADMIN / USER | Admin sees all; user sees own |
| GET | `/orders/:id` | ADMIN / owner | View order |
| POST | `/orders` | ADMIN / USER | Place preorder for signed-in account |
| PUT | `/orders/:id` | ADMIN | Edit order |
| PATCH | `/orders/:id/status` | ADMIN | Update order status |
| DELETE | `/orders/:id` | ADMIN | Delete order |
| GET | `/dashboard` | ADMIN | Dashboard totals and recent orders |

## Register

```json
{"name":"Alex Santos","email":"alex@example.com","password":"StrongPass123"}
```

Registration always assigns `USER`; the client cannot request an ADMIN role.

## Login response

```json
{"token":"<JWT>","user":{"id":2,"name":"Alex Santos","email":"alex@example.com","role":"USER"}}
```

## Create preorder

```json
{"customerNote":"Less sugar","items":[{"productId":4,"quantity":2}]}
```

The server takes the customer name and user ID from the authenticated account, calculates prices from the database, and saves the account relationship.

## Error responses

- `400`: invalid request data
- `401`: missing, invalid, or expired token
- `403`: authenticated account lacks the required role or does not own the requested order
- `404`: requested resource not found
- `409`: email already registered
- `500`: unexpected server error
