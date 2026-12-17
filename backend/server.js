const express = require("express");

const app = express();
const PORT = 3000;

// Middleware to read JSON data
app.use(express.json());

// Sample destination data
let destinations = [
    { id: 1, name: "Ballari", state: "Karnataka" },
    { id: 2, name: "Bengaluru", state: "Karnataka" },
    { id: 3, name: "Hyderabad", state: "Telangana" },
    { id: 4, name: "Tirupati", state: "Andhra Pradesh" },
    { id: 5, name: "Hampi", state: "Karnataka" },
    { id: 6, name: "Mysuru", state: "Karnataka" }
];

// GET: Retrieve all destinations
app.get("/api/destinations", (req, res) => {
    res.status(200).json(destinations);
});

// GET: Retrieve one destination by ID
app.get("/api/destinations/:id", (req, res) => {
    const id = Number(req.params.id);

    const destination = destinations.find(place => place.id === id);

    if (!destination) {
        return res.status(404).json({
            message: "Destination not found"
        });
    }

    res.status(200).json(destination);
});

// POST: Add a new destination
app.post("/api/destinations", (req, res) => {
    const { name, state } = req.body;

    if (!name || !state) {
        return res.status(400).json({
            message: "Name and state are required"
        });
    }

    const newDestination = {
        id: destinations.length > 0
            ? Math.max(...destinations.map(place => place.id)) + 1
            : 1,
        name,
        state
    };

    destinations.push(newDestination);

    res.status(201).json({
        message: "Destination added successfully",
        destination: newDestination
    });
});

// PUT: Update a destination
app.put("/api/destinations/:id", (req, res) => {
    const id = Number(req.params.id);

    const destination = destinations.find(place => place.id === id);

    if (!destination) {
        return res.status(404).json({
            message: "Destination not found"
        });
    }

    const { name, state } = req.body;

    if (!name || !state) {
        return res.status(400).json({
            message: "Name and state are required"
        });
    }

    destination.name = name;
    destination.state = state;

    res.status(200).json({
        message: "Destination updated successfully",
        destination
    });
});

// DELETE: Remove a destination
app.delete("/api/destinations/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = destinations.findIndex(place => place.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Destination not found"
        });
    }

    const deletedDestination = destinations.splice(index, 1)[0];

    res.status(200).json({
        message: "Destination deleted successfully",
        destination: deletedDestination
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
