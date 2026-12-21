# BREWPOINT low-fidelity wireframes

These are structural wireframes to guide the implementation; the actual React UI uses the same main information hierarchy with a dark coffee-inspired theme.

## Dashboard
```text
+----------------------+----------------------------------------------+
| BREWPOINT            | Good day, Brewpoint team                 [BP]|
| Dashboard            +----------------------------------------------+
| Coffee menu          | DASHBOARD                                    |
| Orders               | [Menu products] [Total orders]              |
| Reports              | [Active orders] [Completed sales]           |
|                      |                                              |
|                      | Recent orders                                |
|                      | Order # | Customer | Items | Total | Status  |
+----------------------+----------------------------------------------+
```

## Coffee menu
```text
+--------------------------------------------------------------+
| Coffee menu                               [+ Add product]     |
| [ Search products...                       ] [Search]         |
| Product | Category | Size | Price | Availability | Actions    |
| Espresso| Hot Coffee| Reg  | ...   | Available    | Edit/Delete|
+--------------------------------------------------------------+
```

## Product form
```text
+--------------------------------------------------------------+
| Add / Edit product                                            |
| Product name [________________________________________]       |
| Description  [________________________________________]       |
| Category [____________] Size [________] Price [________]      |
| Image URL [___________________________________________]       |
| [x] Available for ordering                                    |
|                                      [Cancel] [Save product]  |
+--------------------------------------------------------------+
```

## Orders and new order
```text
+--------------------------------------------------------------+
| Orders                                      [+ New order]     |
| Status [All statuses v]                                       |
| Order | Customer | Items | Total | Date | Status | Update     |
+--------------------------------------------------------------+

+--------------------------------------------------------------+
| Create order                                                  |
| Customer name [______________________________________]        |
| Order note [_________________________________________]        |
| Product [Choose product v] Quantity [__] [Remove]             |
| [+ Add another item]                                          |
| Order total: PHP ______                                       |
|                                       [Cancel] [Create order] |
+--------------------------------------------------------------+
```
