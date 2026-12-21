# BREWPOINT — 10-slide presentation outline (10-minute presentation)

1. **Title** — BREWPOINT, Coffee Shop Management & Pre-Order System; group number, section, actual members and roles.
2. **Problem & users** — manual order taking, product tracking and sales monitoring; target campus/local coffee shop, staff and customers.
3. **Objectives & scope** — product CRUD, order processing, order status, search/filter, sales summary. Out of scope: online payment gateway and customer login.
4. **System architecture** — React TSX → HTTP/JSON → Express TypeScript REST API → Prisma → MySQL; API returns JSON to React.
5. **Database design** — show `docs/ERD.md`; explain Product, CustomerOrder and OrderItem relationships.
6. **API design** — show key GET/POST/PUT/PATCH/DELETE endpoints and 200/201/204/400/404/500 responses.
7. **Tech stack** — React/TypeScript UI, Express/TypeScript API, MySQL relational database, Prisma ORM, Zod validation, Postman, GitHub.
8. **Live demonstration** — product create/view/edit/delete; order creation with related order items; invalid input; search; restart persistence; Postman 400/404.
9. **Challenges & solutions** — use only challenges your group actually encountered (e.g. relational order totals, validation, API error handling) and explain your actual fix.
10. **Conclusion & future work** — working CRUD prototype; future authentication/roles, payment integration, inventory stock, receipt printing, charts.

## Timing
About 1 minute per slide for slides 1–7 and 9–10; reserve roughly 3 minutes for the live demo. Every member must speak. Keep the total presentation/demo to about 10 minutes, then allow 10 minutes for defense.

## Replace before defense
Fill in actual names, section, group number, real task assignment, and real challenges. Do not claim features that are not implemented or invent challenges/contributions.
