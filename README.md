# 🎟️ Airline Booking System: Booking Service

The booking half of my Airline Booking System. It creates bookings, checks payments, and cancels or expires unpaid bookings. It talks to the [Flight Service](https://github.com/vedantpatel901/airline-booking-system-backend) over REST to read flight details and to reserve or release seats.

**Tech stack:** Node.js, Express.js, MySQL, Sequelize ORM, Axios, cron, Winston (logging)

---

## 🔁 How a booking works

```mermaid
sequenceDiagram
    participant U as Client
    participant B as Booking Service
    participant F as Flight Service
    U->>B: POST /booking (flightId, userId, noOfSeats)
    B->>F: GET /flights/:id
    F-->>B: price, totalSeats
    B->>B: check seats available
    B->>F: PATCH /flights/:id/seats (dec: true)
    B->>B: save booking, status INITIATED, inside a DB transaction
    B-->>U: booking created
    U->>B: POST /booking/makepayment (bookingId, userId, totalCost)
    B->>B: validate and mark BOOKED
    B-->>U: booking confirmed
```

If the user does not pay within **5 minutes**, a cron job checks for expired bookings every minute, cancels them, and gives the seats back to the flight.

---

## ✨ Features

- Create a booking: checks the flight exists, checks seats are available, calculates total cost, reserves seats on the Flight Service
- Database transactions with commit and rollback for booking and payment steps
- Payment check (simulated) before confirming. It rejects the payment if:
  - the booking is already cancelled or already booked
  - the booking is older than 5 minutes
  - the total cost does not match
  - the user is not the owner of the booking
- Booking cancellation that restores seats on the Flight Service
- Cron job that cancels bookings left unpaid for more than 5 minutes
- Centralised error handling with `AppError` and HTTP status codes

---

## 🔌 API Endpoints

- **Local base URL:** `http://localhost:<PORT>/api/v1`
- **Production base URL:** `https://flight-booking-services.onrender.com/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/info` | Health check |
| POST | `/booking` | Create a booking |
| POST | `/booking/makepayment` | Pay for a booking |

**Create booking body:**
```json
{ "flightId": 1, "userId": 1, "noOfSeats": 2 }
```

**Make payment body:**
```json
{ "bookingId": 1, "userId": 1, "totalCost": 12000 }
```

Send the required `x-idempotency-key` header with each payment, using a new value for every payment. These keys are stored in memory and reset when the server restarts.

```http
POST /api/v1/booking/makepayment
x-idempotency-key: pay-001
Content-Type: application/json

{ "bookingId": 1, "userId": 1, "totalCost": 12000 }
```

---

## 🚀 Production Deployment

The service is deployed on Render: [https://flight-booking-services.onrender.com](https://flight-booking-services.onrender.com).

- **Health check URL:** [https://flight-booking-services.onrender.com/api/v1/info](https://flight-booking-services.onrender.com/api/v1/info)
- **Database:** TiDB Cloud
- Configure the Render health check path as `/api/v1/info`.
- Set the database connection variables (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`) in Render using the values provided by TiDB Cloud. Set `TIDB_ENABLE_SSL=true` for the production TLS connection.
- Use the `PORT` provided by Render for the web service; `DB_PORT` is the separate TiDB database port.

---

## ⚙️ Run Locally

**Prerequisites:** Node.js 18+, MySQL, the [Flight Service](https://github.com/vedantpatel901/airline-booking-system-backend) running on port 3000

```bash
git clone https://github.com/vedantpatel901/Flight-Booking-services.git
cd Flight-Booking-services
npm install
```

1. Copy `.env.example` to `.env` and set `PORT`, `FLIGHT_SERVICE_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`. For production, set `TIDB_ENABLE_SSL=true`; the production database connection requires this setting and uses TLS.
2. Run database migrations:
```bash
npm run db:migrate
```
3. Start the service:
```bash
npm start
```

For development with automatic restarts, run `npm run dev`. In production, provide the environment variables through your hosting environment rather than committing `.env` or database credentials.

---

## 📌 Status and Known Limitations

| Area | Status |
|---|---|
| Create booking, payment check, cancel, auto-expiry | ✅ Done |
| Real payment gateway | ⏳ Not yet (payment is a simulated check) |
| User authentication | ⏳ Not yet |
| Flight Service URL | ✅ Configured with `FLIGHT_SERVICE_URL` (defaults to `http://localhost:3000` for local development) |
| Automated tests | ⏳ Not yet |

---

## 👤 Author

**Vedant Patel**: [LinkedIn](https://www.linkedin.com/in/vedant-patel-078445312) · [GitHub](https://github.com/vedantpatel901) · vedantpatel3259@gmail.com
