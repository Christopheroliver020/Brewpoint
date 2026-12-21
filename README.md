# BREWPOINT — Coffee Shop Management & Pre-Order System

A learning-project full-stack application for a campus/local coffee shop. It uses an Express REST API in TypeScript, React + TypeScript, MySQL, and Prisma.

## Features
- Separate ADMIN and USER sign-in experiences with role-based route and API authorization
- Customer registration, available-menu browsing, preorders, and personal order history
- Admin dashboard, product management, all-order management, and reports
- Dashboard summary and recent orders
- Product CRUD (create, list, view, update, delete)
- Order CRUD with related order items (one order has many order items)
- New order form with multiple products and calculated totals
- Product search, category/status filters, and server-side pagination
- Zod request validation and centralized API errors
- Responsive React UI with loading, error, empty, and delete-confirmation states
- Seed data, API documentation, ERD, and Postman collection

## Requirements
Node.js 20+, npm, MySQL 8+ (XAMPP MySQL is suitable), Git, and Postman.

## Setup
### 1. Database
Create a MySQL database:
```sql
CREATE DATABASE brewpoint_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Server
```bash
cd server
npm install
copy .env.example .env
```
Edit `server/.env` and set your MySQL username/password. Then:
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```
API runs at `http://localhost:4000/api`.

### 3. Client (new terminal)
```bash
cd client
npm install
copy .env.example .env
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Environment
Never commit `.env`. Use `.env.example` as the template. The frontend API URL is configurable through `VITE_API_URL`.

## Project structure
- `server/` Express API, Prisma schema, seed script
- `client/` React TypeScript application
- `docs/` ERD, API reference, Postman collection, presentation outline

## Suggested two-member task split
- Member 1: Prisma/database, Express routes, validation, error middleware, API tests.
- Member 2: React pages/components, API service, responsive styling, frontend validation.
Both members should review, understand, test, and make meaningful commits to their own work. Replace this section with actual member names and actual responsibilities.

## Important scope notes
This academic starter includes customer-name capture at checkout, not a full customer account/authentication/payment gateway. Orders are recorded as cash/on-site payment for demonstration. Do not present mock/demo transactions as real payments. Add authentication and authorization before deploying publicly.

## Git workflow
Each member should clone the same repository, create a feature branch, make small meaningful commits, push, and open a pull request. Do not fabricate commit history; commit actual contributions.


## Role-based accounts (added)

The `User` database table stores both account types. Its `role` field is an enum with `ADMIN` and `USER` values. Registration is public but always creates a `USER`. Admin privileges are never accepted from the registration form.

### Default administrator for local development

The seed script creates or confirms this administrator:
- Email: `admin@brewpoint.local`
- Password: `BrewpointAdmin123!`

Change `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` before seeding if you want different local credentials. Do not use the demo password in a deployed system. Keep `.env` private.

### Apply the database update

For an existing database, after installing the updated server dependencies and configuring `server/.env`, run:

```bash
cd server
npm install
npx prisma generate
npx prisma migrate dev --name add_user_roles
npm run db:seed
npm run dev
```

For a fresh database, use `npx prisma migrate dev --name init` instead of `add_user_roles`.

Set `JWT_SECRET` in `server/.env` to a unique random value of at least 32 characters. The API refuses to start without it. The example value is a placeholder, not a production secret.

### Account permissions

| Feature | ADMIN | USER |
|---|---:|---:|
| Admin dashboard and reports | Yes | No |
| Add/edit/delete menu products | Yes | No |
| View all customer orders | Yes | No |
| Update/cancel/delete orders | Yes | No |
| Browse available menu | Yes | Yes |
| Create preorder | Yes | Yes |
| View own orders | Yes | Yes |
| View another user's orders | Yes | No |

The API enforces permissions on the server; hiding links in the React interface is not the security boundary.
