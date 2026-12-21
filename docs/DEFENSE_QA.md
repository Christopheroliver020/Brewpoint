# Individual defense preparation

## Core questions and answer guides

**1. What happens when the staff creates a product?**
React form validates basic fields, then the API service sends a POST request with JSON. Express receives it, Zod validates the request, Prisma inserts it into MySQL, and the API returns HTTP 201 with the created product. React refreshes the list.

**2. How are the entities related?**
One CustomerOrder has many OrderItems. Each OrderItem points to one Product. `orderId` and `productId` are foreign keys. The order total is the sum of item subtotals.

**3. Why use HTTP 201?**
201 Created indicates a resource was successfully created. GET/PUT/PATCH return 200 for successful responses; DELETE returns 204 when no response body is needed; invalid data returns 400; missing records return 404.

**4. Why TypeScript?**
It provides static types for product/order data, function parameters and API responses, helping detect type mistakes during development.

**5. How does server-side search work?**
The React client sends query parameters such as `?search=latte&page=1&limit=10`. Express reads them and Prisma applies a database `where`, `skip`, and `take` before returning results and pagination metadata.

**6. What does centralized error middleware do?**
It provides a consistent JSON response for errors that reach Express middleware, avoiding repeated error formatting in every route.

**7. How is data persisted?**
Prisma writes records to MySQL. Restarting React or the API does not remove database records.

## Live modification practice
Each member should practice a small change in their own code (e.g. add a Zod max-length rule or a UI field), run the application, and explain the result. Every member must understand the code they personally committed.
