# Project Proposal — BREWPOINT

## Project title
BREWPOINT: Coffee Shop Management & Pre-Order System

## Background and problem
Small campus and community coffee shops may record orders manually and maintain product information separately. This can slow order taking, make it harder to keep prices consistent, and complicate order-status and sales monitoring.

## Proposed solution
BREWPOINT is a browser-based application for staff to maintain the coffee menu, create customer orders containing multiple products, update order statuses, and review a basic sales summary. It stores records in MySQL through an Express REST API.

## General objective
To design and implement a full-stack web application that supports menu/product management and customer order processing for a small coffee shop.

## Specific objectives
1. Implement create, read, update, and delete operations for products.
2. Implement create, read, update, and delete operations for customer orders.
3. Connect orders and products through order-item records in a one-to-many relational design.
4. Validate input on the client and server.
5. Provide server-side search, filtering, and pagination parameters.
6. Present dashboard and completed-sales summary information from the database.

## Scope and limitations
The academic prototype focuses on staff-facing menu and order operations. It does not include customer accounts, online payment processing, delivery tracking, or production inventory accounting. Order payment is not processed by this application. Authentication and role-based authorization should be added before public deployment.

## Main entities
- Product
- CustomerOrder
- OrderItem

## Member assignment (complete with actual group details)
- Member 1: [Name] — server/API/database tasks and API test evidence.
- Member 2: [Name] — React pages/components and frontend integration.
- Both members: integration testing, documentation, presentation, and individual defense preparation.

## Proposal approval details
Group No.: [Fill in]  |  Year & Section: [Fill in]  |  Instructor approval/date: [If required]
