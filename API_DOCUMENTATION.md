# 🔌 API Documentation - MUN 2026

## Base URL

**Development:** `http://localhost:3000/api`  
**Production:** `https://yourdomain.com/api`

---

## Authentication

Currently, the API does not require authentication. In production, you should add:
- API Keys
- JWT Tokens
- Session Management

---

## Endpoints

### Registrations

#### Get All Registrations

**Endpoint:** `GET /api/registrations`

**Description:** Retrieve all conference registrations

**Response:**
```json
{
  "success": true,
  "registrations": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "city": "New York",
      "college": "Harvard University",
      "course": "Political Science",
      "year": "3",
      "experience": "intermediate",
      "committee1": "unsc",
      "country": "United States",
      "linkedin": "https://linkedin.com/in/johndoe",
      "requirements": "Vegetarian meals",
      "status": "pending",
      "createdAt": "2026-01-15T10:30:00.000Z",
      "updatedAt": "2026-01-15T10:30:00.000Z"
    }
  ]
}
```

**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Database error

---

#### Create Registration

**Endpoint:** `POST /api/registrations`

**Description:** Create a new conference registration

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "city": "New York",
  "college": "Harvard University",
  "course": "Political Science",
  "year": "3",
  "experience": "intermediate",
  "committee1": "unsc",
  "country": "United States",
  "linkedin": "https://linkedin.com/in/johndoe",
  "requirements": "Vegetarian meals"
}
```

**Response:**
```json
{
  "success": true,
  "registration": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "status": "pending",
    "createdAt": "2026-01-15T10:30:00.000Z",
    "updatedAt": "2026-01-15T10:30:00.000Z",
    ...
  },
  "message": "Registration submitted successfully"
}
```

**Status Codes:**
- `201 Created` - Registration created
- `500 Internal Server Error` - Database error

---

#### Update Registration Status

**Endpoint:** `PUT /api/registrations`

**Description:** Update registration status (approve/reject)

**Request Body:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "approved"
}
```

**Valid Status Values:**
- `pending`
- `approved`
- `rejected`

**Response:**
```json
{
  "success": true,
  "message": "Registration status updated successfully"
}
```

**Status Codes:**
- `200 OK` - Updated successfully
- `400 Bad Request` - Missing required fields
- `404 Not Found` - Registration not found
- `500 Internal Server Error` - Database error

---

#### Delete Registration

**Endpoint:** `DELETE /api/registrations?id={uuid}`

**Description:** Delete a registration

**Query Parameters:**
- `id` (required) - UUID of the registration

**Example:**
```
DELETE /api/registrations?id=550e8400-e29b-41d4-a716-446655440000
```

**Response:**
```json
{
  "success": true,
  "message": "Registration deleted successfully"
}
```

**Status Codes:**
- `200 OK` - Deleted successfully
- `400 Bad Request` - Missing ID parameter
- `404 Not Found` - Registration not found
- `500 Internal Server Error` - Database error

---

## Data Models

### Registration

```typescript
interface Registration {
  id: string;                    // UUID v4
  name: string;
  email: string;
  phone: string;
  city: string;
  college: string;
  course: string;
  year: string;                  // "1" | "2" | "3" | "4"
  experience: string;            // "none" | "beginner" | "intermediate" | "advanced"
  committee1: string;            // "unsc" | "unga" | "unhrc" | "who" | "unep" | "disec"
  country: string;
  linkedin?: string;             // Optional
  requirements?: string;         // Optional
  status: string;                // "pending" | "approved" | "rejected"
  createdAt: string;             // ISO 8601 date
  updatedAt: string;             // ISO 8601 date
}
```

---

## Error Handling

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common Error Messages

- `"Failed to fetch registrations"` - Database connection or query error
- `"Failed to create registration"` - Registration creation failed
- `"Missing required fields"` - Required data not provided
- `"Registration not found"` - ID doesn't exist
- `"Missing registration ID"` - ID parameter not provided

---

## Rate Limiting

**Current:** No rate limiting  
**Recommended for production:** 100 requests per minute per IP

Implement using:
- `express-rate-limit`
- Cloudflare
- API Gateway

---

## CORS

Current configuration allows all origins (`*`).

For production, restrict to your domain:

```javascript
const allowedOrigins = ['https://yourdomain.com'];
```

---

## Example Usage

### JavaScript/Fetch

```javascript
// Create registration
const response = await fetch('/api/registrations', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    college: 'Harvard',
    committee1: 'unsc'
  })
});

const data = await response.json();
console.log(data);
```

### cURL

```bash
# Create registration
curl -X POST http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "college": "Harvard",
    "committee1": "unsc"
  }'

# Get all registrations
curl http://localhost:3000/api/registrations

# Update status
curl -X PUT http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -d '{
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "approved"
  }'

# Delete registration
curl -X DELETE "http://localhost:3000/api/registrations?id=550e8400-e29b-41d4-a716-446655440000"
```

---

## Future Enhancements

- [ ] Authentication & Authorization
- [ ] Pagination for GET requests
- [ ] Search & Filter endpoints
- [ ] File upload for resumes/portfolios
- [ ] Email notifications
- [ ] Payment integration
- [ ] Bulk operations
- [ ] WebSocket for real-time updates

---

## Testing

All endpoints have been tested and verified:

✅ POST - Create registration  
✅ GET - Fetch all registrations  
✅ PUT - Update status  
✅ DELETE - Remove registration  
✅ Error handling  
✅ MongoDB integration  
✅ UUID implementation  

---

## Support

For API issues or questions:
- GitHub Issues: [Report Issue](https://github.com/yourusername/mun-2026-cyberpunk/issues)
- Email: api-support@mun2026.com