# Finance Dashboard Backend

## Objective
To build a role-based backend system for managing financial data and generating dashboard-level insights through secure and scalable APIs.

A robust backend REST API for a finance dashboard system built with Node.js, Express, TypeScript, and Prisma (SQLite).

- **User & Role Management**: Simple `VIEWER`, `ANALYST`, and `ADMIN` role-based access control.
- **User-Scoped Data**: Financial records are securely isolated per user to ensure data privacy.
- **Financial Records CRUD**: Security-first implementation with strict RBAC.
- **Advanced Filtering**: Filter records by type and category with full search support.
- **Optimized Dashboard APIs**: High-performance database-level aggregation for financial metrics.
- **Robust Validation**: Type-safe request validation and sanitization using **Zod**.
- **Global Error Handling**: Predictable, centralized fault-management with descriptive error responses.
- **Observability**: Integrated request logging with **Morgan**.
- **Stateless Authentication**: JWT-based session management.

## Tech Stack
- **Node.js**: Runtime environment
- **Express**: Web framework
- **TypeScript**: Static typing
- **Prisma**: ORM
- **SQLite**: Lightweight relational database

## Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Database**
   The application uses SQLite, so no complex database servers are needed. The database will automatically be created.
   ```bash
   npx prisma db push
   ```

3. **Environment Variables**
   The application uses a `.env` file (included for convenience in this assignment context).
   - `DATABASE_URL="file:./dev.db"`
   - `JWT_SECRET="super-secret-key-change-me"`

4. **Running the Server**
   ```bash
   # Development mode (auto-reloads)
   npm run dev

   # Production mode
   npm run build
   npm start
   ```
   *Server runs on: http://localhost:3000*

## API Documentation

All API endpoints should be prefixed with `http://localhost:3000/api`.

### Authentication
- `POST /auth/register`: Create a new user.
  - Body: `{ "name": "John", "email": "john@example.com", "password": "password123", "role": "ADMIN" }`
  - Valid roles: `ADMIN`, `ANALYST`, `VIEWER`
- `POST /auth/login`: Authenticate and receive a JWT.
  - Body: `{ "email": "john@example.com", "password": "password123" }`

*Note: Passwords are securely hashed using **bcrypt** before being stored in the database.*

### User Access Control Policies
- **ADMIN**: Can Create, Read, Update, and Delete records. Can view dashboard summaries.
- **ANALYST**: Can Read records and view dashboard summaries.

*Note: You must include the JWT in the `Authorization` header for the following endpoints:*
`Authorization: Bearer <your_token>`

### Records
- `POST /records` (Admin only)
  - Create a new financial record.
  - Body: `{ "amount": 150.50, "type": "EXPENSE", "category": "Food", "notes": "Lunch" }`
- `GET /records` (Admin & Analyst)
  - Fetch all records.
  - Optional Query Params: `?type=EXPENSE&category=Food`
- `PUT /records/:id` (Admin only)
  - Update an existing record.
- `DELETE /records/:id` (Admin only)
  - Delete a record.

- **Response Example**:
  ```json
  [
    {
      "id": "uuid-1",
      "amount": 2500.75,
      "type": "INCOME",
      "category": "Project Payment",
      "notes": "Backend Assignment Complete",
      "date": "2026-04-03T22:22:34.000Z"
    }
  ]
  ```

### Dashboard
- `GET /dashboard` (Admin, Analyst & Viewer)
  - Returns aggregation metrics for the frontend dashboard.
  - Response Example:
    ```json
    {
      "totalIncome": 5000,
      "totalExpense": 150.50,
      "netBalance": 4849.50,
      "categoryTotals": {
        "Salary": 5000,
        "Food": 150.50
      }
    }
    ```

### Error Responses
All API errors return a consistent JSON structure with appropriate HTTP status codes:
```json
{
  "error": "Unauthorized access"
}
```

## Quick Test Flow
1. **Register** a new user at `POST /api/auth/register`.
2. **Login** at `POST /api/auth/login` to receive your JWT.
3. **Create records** at `POST /api/records` (requires ADMIN role).
4. **Fetch records** at `GET /api/records` to see your personal data.
5. **View dashboard** at `GET /api/dashboard` for aggregated personal metrics.
