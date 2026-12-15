# E-Commerce Management API

Product-management REST API built with Node.js, Express, and MongoDB.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string.
3. Start the API with `npm start` (or `npm run dev` for development).

The server listens on port `3005` by default. Set `PORT` to change it.

## Product endpoints

| Method | Endpoint | Success response |
| --- | --- | --- |
| `POST` | `/api/products` | `201 Created` with the product |
| `GET` | `/api/products` | `200 OK` with a product array |
| `GET` | `/api/products/:id` | `200 OK` with the product |
| `PUT` | `/api/products/:id` | `200 OK` with the updated product |
| `DELETE` | `/api/products/:id` | `204 No Content` |

Create products with JSON fields `productName`, `category`, `price`, and `stock`. `description` is optional and defaults to an empty string. Product names and categories are required, price must be greater than zero, and stock must be zero or greater.

Invalid input or IDs return `400 Bad Request`; missing products return `404 Not Found`.

Example request:

```json
{
  "productName": "Desk lamp",
  "category": "Lighting",
  "price": 29.99,
  "stock": 12,
  "description": "Adjustable LED desk lamp"
}
```
