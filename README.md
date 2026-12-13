# BookMyEvent - Event Ticket Booking System

BookMyEvent is a full-stack event ticket booking application developed as part of the Incubyte Software Craftsperson Apprentice assessment.

The application allows users to discover upcoming events, search and filter events, book tickets, manage their bookings and cancel reservations. Administrators can create, update and delete events and manage available seats.

The project focuses on backend business logic, authentication, database consistency, automated testing and a responsive user interface.

## Live Application

- Frontend: https://bookmyevent-three.vercel.app
- Backend: https://incubyte-event-ticket-booking-qrby.onrender.com
- GitHub: https://github.com/abRaq45/incubyte-event-ticket-booking

The backend is hosted on Render, the frontend is hosted on Vercel, and MongoDB Atlas is used for persistent data storage.

Note: The backend may take some time to respond if the Render service is inactive.

## Demo Access

- Email: raquib@gmail.com
- Password: raquib123

### User Access

Users can create a free account using the registration page and immediately access the event booking features.

### Admin Access

Admin login credentials can be shared privately with the assessment evaluator to demonstrate administrative functionality.

For security reasons, admin passwords are not published in this public repository.

Instructions for creating an admin account in a local environment are provided below.

## Features

### User Features

- User registration and login
- JWT-based authentication
- Browse upcoming events
- Search events by name
- Filter events by category and venue
- Advanced date and price range filtering
- View event images and available seats
- Select ticket quantity
- View total ticket price before booking
- Book tickets
- View personal booking history
- Cancel eligible bookings
- Responsive user interface

### Admin Features

- Role-based admin authorization
- Dedicated admin dashboard
- Create new events
- Update existing events
- Delete events
- Increase available seats
- Manage event details, images and ticket prices

## Business Rules

- Every event must have a unique event code.
- Ticket quantity must be a positive whole number.
- Users cannot book more tickets than the available seats.
- Events that have already started cannot be booked.
- Booking buttons are disabled for sold-out or started events.
- Successful bookings reduce available seats.
- Booking records preserve the total price at the time of booking.
- Only the owner of a booking can cancel it.
- Bookings cannot be cancelled after the event starts.
- Cancellation restores the reserved seats.
- A booking cannot be cancelled twice.
- Only administrators can manage events and add seats.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, HTML5, CSS3, Tailwind CSS |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios, REST API |
| Routing | React Router |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Code Quality | ESLint |
| Version Control | Git, GitHub |
| Deployment | Render, Vercel |

## Project Architecture

The application follows a layered architecture to separate responsibilities and improve maintainability.

```text
React Frontend
      |
      | HTTP Requests / JWT
      v
Express Routes
      |
Authentication and Authorization Middleware
      |
Controllers
      |
Services
      |
Mongoose Models
      |
MongoDB Atlas
```

- Routes define REST API endpoints.
- Middleware handles authentication and authorization.
- Controllers handle HTTP requests and responses.
- Services contain business logic and validation.
- Models define database schemas and constraints.
- React components and pages handle user interaction.

MongoDB transactions are used during booking and cancellation to maintain consistency between booking records and available seats.

Conditional atomic updates help prevent overselling tickets during concurrent booking requests.

## Project Structure

```text
incubyte-event-ticket-booking/
|
|-- backend/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- tests/
|   |-- utils/
|   |-- app.js
|   |-- server.js
|   |-- jest.config.js
|   |-- package.json
|   |-- .env.example
|
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   |-- styles/
|   |   |-- tests/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   |-- index.css
|   |-- package.json
|   |-- vite.config.js
|   |-- vercel.json
|   |-- .env.example
|
|-- docs/
|-- screenshots/
|-- prompts/
|-- .gitignore
|-- README.md
```

## Getting Started

### Prerequisites

- Node.js 22.19.0 or a compatible newer version
- npm
- Git
- MongoDB Atlas account or a MongoDB replica set
- Web browser

A MongoDB deployment supporting transactions is required for booking and cancellation operations.

### 1. Clone the Repository

```bash
git clone https://github.com/abRaq45/incubyte-event-ticket-booking.git

cd incubyte-event-ticket-booking
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm ci
```

Create a `.env` file inside the backend directory using `.env.example` as a reference.

```env
PORT=8080
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

Replace the placeholder values with a valid MongoDB connection string and a strong JWT secret.

For MongoDB Atlas:

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Configure network access for your development environment.
4. Copy the database connection string.
5. Add the connection string to the backend `.env` file.

Start the backend server:

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

The backend will run at:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory from the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm ci
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

Both the backend and frontend must be running for local development.

## User Roles

| Role | Permissions |
|---|---|
| USER | Browse events, search, book tickets and cancel personal bookings |
| ADMIN | Manage events and available seats, along with regular user functionality |

Newly registered users receive the USER role by default.

### Creating an Admin Account

For local development:

1. Register a new account using the application.
2. Open the connected MongoDB database.
3. Navigate to the users collection.
4. Find the registered user.
5. Change the role field from USER to ADMIN.
6. Log out and log in again.

The admin dashboard will become accessible after authentication.

Public registration does not allow users to assign themselves the ADMIN role.

## API Documentation

Base URL for local development:

```text
http://localhost:8080/api
```

Protected endpoints require a valid JWT token.

```http
Authorization: Bearer YOUR_TOKEN
```

### Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /api/auth/register | Register a new user | Public |
| POST | /api/auth/login | Authenticate a user | Public |

### Event APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /api/events | Get upcoming events | Authenticated |
| GET | /api/events/search | Search and filter events | Authenticated |
| POST | /api/events | Create an event | Admin |
| PUT | /api/events/:id | Update an event | Admin |
| DELETE | /api/events/:id | Delete an event | Admin |

### Booking APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /api/events/:id/book | Book tickets | Authenticated |
| POST | /api/events/:id/add-seats | Increase available seats | Admin |
| GET | /api/bookings/me | Get personal bookings | Authenticated |
| POST | /api/bookings/:id/cancel | Cancel a booking | Booking owner |

### Additional Supported Endpoints

The following endpoints are retained for compatibility with the existing frontend implementation.

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/bookings | Create a booking |
| GET | /api/bookings/my | Get personal bookings |
| PATCH | /api/bookings/:id/cancel | Cancel a booking |
| PATCH | /api/events/:id/seats | Increase available seats |

These endpoints use the same underlying business logic.

## Example API Requests

### Register a User

```http
POST /api/auth/register
```

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "DemoPassword123"
}
```

### Login

```http
POST /api/auth/login
```

```json
{
  "email": "demo@example.com",
  "password": "DemoPassword123"
}
```

The email and password above are illustrative request values, not live account credentials.

### Create an Event

```http
POST /api/events
```

```json
{
  "eventCode": "EVT101",
  "name": "Live Music Festival",
  "venue": "Pune",
  "category": "Music",
  "dateTime": "2027-06-20T18:00:00+05:30",
  "ticketPrice": 999,
  "availableSeats": 100
}
```

This endpoint requires admin authorization. An optional imageUrl field can also be provided.

### Search Events

```http
GET /api/events/search?name=Music
```

Supported query parameters:

| Parameter | Description |
|---|---|
| name | Search by event name |
| venue | Search by venue |
| category | Filter by category |
| startDate | Beginning of date range |
| endDate | End of date range |
| minPrice | Minimum ticket price |
| maxPrice | Maximum ticket price |

Price range example:

```http
GET /api/events/search?category=Music&minPrice=500&maxPrice=1500
```

Date range example:

```http
GET /api/events/search?startDate=2027-06-01&endDate=2027-06-30
```

Multiple filters can be combined in the same request.

### Book Tickets

```http
POST /api/events/:id/book
```

```json
{
  "tickets": 2
}
```

### Add Seats

```http
POST /api/events/:id/add-seats
```

```json
{
  "seats": 50
}
```

### View Personal Bookings

```http
GET /api/bookings/me
```

### Cancel a Booking

```http
POST /api/bookings/:id/cancel
```

The booking ID is provided in the URL.

## Database Design

### User

- Unique ID
- Name
- Email
- Hashed password
- Role
- Timestamps

### Event

- Unique ID
- Unique event code
- Name
- Venue
- Category
- Date and time
- Ticket price
- Available seats
- Optional image URL
- Timestamps

### Booking

- Unique ID
- User reference
- Event reference
- Ticket quantity
- Total booking price
- Booking date and time
- Booking status
- Timestamps

Booking status can be CONFIRMED or CANCELLED.

## Test-Driven Development

The backend was developed with a focus on test-driven development and validation of business requirements.

The development process included:

1. Writing tests for expected behaviour.
2. Running tests to identify missing functionality.
3. Implementing the required functionality.
4. Running tests again to verify the implementation.
5. Improving code structure while preserving behaviour.

The Git history includes explicit RED and GREEN commits for the required API endpoints and date and price filtering functionality.

Earlier development commits combine tests and implementation in the same commit, so not every TDD stage is represented by a separate commit.

Frontend tests were added after the corresponding components were implemented to verify important user interactions and prevent regressions.

## Automated Testing

### Backend Tests

Navigate to the backend directory:

```bash
cd backend
npm test
```

Backend tests cover:

- User registration and validation
- User model validation
- Password hashing
- Login and authentication
- JWT authorization
- Admin access restrictions
- Event model validation
- Event creation and management
- Duplicate event code handling
- Event search and filtering
- Date and price range validation
- Ticket booking
- Insufficient seat handling
- Invalid ticket quantities
- Past event restrictions
- Booking cancellation
- Booking ownership validation
- Duplicate cancellation prevention
- Seat restoration
- Admin seat management
- REST API endpoint behaviour

### Frontend Tests

Navigate to the frontend directory:

```bash
cd frontend
npm test
```

Frontend tests cover:

- Event card rendering
- Event image rendering
- Booking button interaction
- Sold-out event restrictions
- Started event restrictions
- Booking modal functionality
- Ticket quantity and price calculation
- Booking API interaction
- Protected routes
- Advanced filter expansion and collapse
- Search API parameter handling
- Invalid price range validation
- Filter reset functionality

### Test Results

Latest recorded passing test runs:

| Test Suite | Test Files | Passed | Failed |
|---|---:|---:|---:|
| Backend | 12 | 134 | 0 |
| Frontend | 4 | 14 | 0 |
| Total | 16 | 148 | 0 |

Both test suites were executed successfully on 13 December 2026 after the final code changes, with all 148 tests passing.


Backend tests use mocked database operations for service and API behaviour, along with model validation tests. Frontend tests use mocked API responses where appropriate.

These results represent passing automated test cases, not a measured code coverage percentage or a complete end-to-end test suite.

Detailed test report: [Test Report](docs/test-report.md)

### Code Quality and Production Build

Run ESLint:

```bash
cd frontend
npm run lint
```

Generate a production build:

```bash
npm run build
```

The frontend production build completed successfully.

## Screenshots

### Login Page

![Login Page](screenshots/login.png)

### Registration Page

![Registration Page](screenshots/register.png)

### Upcoming Events

![Upcoming Events](screenshots/events.png)

### Advanced Event Filters

![Advanced Filters](screenshots/filters.png)

### Ticket Booking

![Ticket Booking](screenshots/booking.png)

### My Bookings

![My Bookings](screenshots/my-bookings.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### Event Management

![Event Management](screenshots/event-management.png)

## Deployment

### Backend - Render

The Express backend is deployed on Render.

Configuration:

- Root directory: backend
- Build command: npm ci
- Start command: npm start

Environment variables:

- MONGODB_URI
- JWT_SECRET

The application uses the port provided by the hosting environment.

### Frontend - Vercel

The React frontend is deployed on Vercel.

Configuration:

- Root directory: frontend
- Framework: Vite
- Build command: npm run build
- Output directory: dist

Environment variable:

```env
VITE_API_BASE_URL=https://incubyte-event-ticket-booking-qrby.onrender.com/api
```

A Vercel rewrite configuration is included to support client-side routing.

## Security and Data Consistency

The application includes:

- Password hashing using bcryptjs
- JWT-based authentication
- Role-based authorization
- Backend request validation
- Booking ownership verification
- Unique event code constraints
- Transaction-based booking and cancellation
- Conditional atomic seat updates
- Environment-based configuration

Environment example files are provided for local configuration. Actual database credentials and JWT secrets must not be committed to version control.

## Known Limitations and Future Improvements

The current application focuses on the requirements of the assessment.

Possible future improvements include:

- Online payment integration
- Email-based booking confirmation
- Password recovery
- Pagination for large event catalogues
- Dedicated event image upload and storage
- More database integration and end-to-end tests
- Production-specific CORS restrictions
- Improved event deletion handling when existing bookings reference an event
- More comprehensive security and dependency auditing

The application currently reserves tickets without processing actual payments.

## My AI Usage

### AI Tool Used

ChatGPT was used as an AI assistant throughout the development of this assessment.

### How I Used AI

I used ChatGPT extensively during the development process for the following tasks:

- Understanding the assessment requirements and planning the implementation.
- Selecting the technology stack and organizing the project structure.
- Generating backend boilerplate, models, controllers, services, middleware and routes.
- Generating automated test cases and implementing backend business logic.
- Understanding JWT authentication and role-based authorization.
- Implementing booking and cancellation using MongoDB transactions.
- Generating React components, pages and frontend styling.
- Integrating Tailwind CSS and implementing advanced event filtering.
- Debugging test failures, API errors and configuration issues.
- Resolving ESLint errors and production build issues.
- Receiving guidance for Git commits and deployment.
- Preparing project documentation and submission deliverables.

AI assistance included substantial code generation, not only suggestions or explanations.

I integrated the generated code into the project, executed automated tests, shared error outputs for debugging, tested application workflows and verified the deployed application.

I also provided feedback on the frontend design and requested changes to improve the event filtering interface and overall user experience.

### Reflection on AI Usage

Using AI helped me work with the Node.js and React technology stack more efficiently and reduced the time spent on boilerplate code, debugging and configuration.

My primary development background is Java and Spring Boot, so AI assistance was particularly useful when working with Express, Mongoose, Jest and the JavaScript testing ecosystem.

One important observation was that AI-generated code still required verification. During development, I encountered failing tests, incorrect test selectors, API requirement gaps and ESLint issues. These were identified through testing and corrected through further iterations.

This experience reinforced the importance of checking generated code against the actual requirements instead of assuming that it is correct.

AI helped accelerate the implementation, but understanding the architecture, business rules, testing strategy and limitations remains my responsibility.

I intend to continue reviewing the implementation and improving my understanding of the technologies and design decisions used in this project.

### AI Transparency

AI-assisted development is acknowledged through co-author trailers in the Git commit history. Earlier commits may use a different trailer format or may not include the trailer consistently.

The prompts directory is designated for the complete AI conversation records, including implementation guidance, generated code, debugging discussions and corrections.

## Author

Abdul Raquib

Developed for the Incubyte Software Craftsperson Apprentice assessment.

GitHub: https://github.com/abRaq45