Explore South India – Database CRUD Application

About the Project:

Explore South India is a full-stack web application that allows users to explore South Indian destinations. It includes an admin dashboard to manage destinations using Create, Read, Update and Delete (CRUD) operations.

The application uses Node.js, Express.js and SQLite to store and manage destination information.

Technologies Used:
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- SQLite
- Better-SQLite3
- Multer
- Express Session

Features

Public Website:
- Displays South Indian destinations.
- Shows destination images and descriptions.
- Provides Google Maps links.
- Displays attraction details.

Admin Dashboard:
- Admin login and logout.
- Add new destinations.
- Edit existing destinations.
- Delete destinations.
- Upload destination images.
- Add attraction names and links.
- Validate destination information.

Database:
- Stores destination details in SQLite.
- Automatically creates the database and table.
- Keeps data saved after the server restarts.

How to Run the Project
1. Install Node.js.
2. Clone or download this repository.
3. Open the project folder in VS Code.
4. Open the terminal and navigate to the backend folder.

Install dependencies:
npm install

Create a ".env" file in the backend folder and configure the required admin credentials and session secret. Do not upload this file to GitHub.

Start the server::
node server.js

Open the public website:
"http://localhost:3000"

Open the admin login:
"http://localhost:3000/south-india-control"

API Endpoints:

Method           Endpoint                        Purpose
GET              /api/destinations               Get all destinations
GET              /api/destinations/:id           Get a destination by ID
POST             /api/destinations               Add a destination
PUT              /api/destinations/:id           Update a destination
DELETE           /api/destinations/:id           Delete a destination

Admin authentication is required for destination management operations.

HTTP Status Codes:
- 200 – Successful request
- 201 – Resource created
- 400 – Invalid request
- 401 – Unauthorized
- 404 – Destination not found
- 500 – Server error

Testing:
The API and CRUD operations were tested locally using the browser and API testing tools.

Project Purpose:
This project was developed as part of a Full Stack Development Internship to demonstrate frontend development, backend API development, database integration and CRUD operations.
