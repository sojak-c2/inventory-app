const express = require("express");
const cors = require("cors");
const pool = require("../database/db");
const app = express();
const bcrypt = require("bcrypt");
const session = require("express-session");

// MIDDLEWARE
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));

app.use(express.json());

app.use(
    session({
        secret: '12345', // HARDCODED ONLY FOR DEMO PURPOSES
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: 'lax',
            secure: false,
            maxAge: 1000 * 60 * 60 * 24,
        }
    })
);

const requireAuth = (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.status(400).json({ message: "ERROR: ACCESS NOT AUTHORIZED. PLEASE LOGIN" });
    }
    next();
};

// ROUTES

//// NEW ITEM -- POST

app.post("/api/items", requireAuth, async (req, res) => {

    try {

        const { item_name, description, quantity } = req.body; // parse out item info from the request
        const newItem = await pool.query(
            "INSERT INTO items (assoc_user_id, item_name, item_description, item_quantity) VALUES ($1, $2, $3, $4) RETURNING *",
            [req.session.userId, item_name, description, quantity]
        ); // insert the item and info into the DB

        res.json(newItem.rows[0]) // return the inserted item
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "ERROR: unable to INSERT NEW item" });

    }

});

//// GET ALL ITEMS -- GET
app.get("/api/items", async (req, res) => {
    try {
        const allItems = await pool.query(
            "SELECT * FROM items ORDER BY item_id ASC"
        );

        res.json(allItems.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "ERROR: unable to retrieve ALL items" });
    }
});

//// GET SPECIFIC USERS ITEMS -- GET

app.get("/api/my-items/", requireAuth, async (req, res) => {
    try {
        const { uid } = req.params;
        const myItems = await pool.query(
            "SELECT * FROM items WHERE assoc_user_id = $1 ORDER BY item_id ASC",
            [req.session.userId]
        );

        res.json(myItems.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: "ERROR: unable to retrieve SPECIFIC USERS items" });
    }
});

//// EDIT ITEM -- PUT

app.put("/api/my-items/:item_id", requireAuth, async (req, res) => {

    try {
        const { item_id } = req.params;
        const { item_name, description, quantity } = req.body; // parse out item info from the request

        const editItem = await pool.query(
            "UPDATE items SET item_name = $1, item_description = $2, item_quantity = $3 WHERE item_id = $4 RETURNING *",
            [item_name, description, quantity, item_id]
        );

        res.json(editItem.rows[0]);
    } catch (err) {
        console.error(err.message);
    }

});

//// DELETE ITEM -- DELETE

app.delete("/api/my-items/:item_id", requireAuth, async (req, res) => {

    try {
        const { item_id } = req.params;

        const deleteItem = await pool.query(
            "DELETE FROM items WHERE item_id = $1",
            [item_id]
        );

        res.json("item was deleted")
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error on delete" });
    }

});

//// REGISTER NEW USER -- POST
app.post("/api/register", async (req, res) => {

    try {
        const { fname, lname, username, password } = req.body; // parse out item info from the request

        if (!username || !password || !fname || !lname) {
            return res.status(400).json({ message: "ERROR: USERNAME, PASSWORD, FIRST AND LAST NAMES ARE ALL REQUIRED" });
        }

        // VERIFY NO EXISTING USER
        const userExists = await pool.query(
            "SELECT * FROM users WHERE username=$1",
            [username.trim()]
        );

        if (userExists.rowCount > 0) {
            return res.status(400).json({ message: "ERROR: A MATCHING USERNAME FOUND. MAKE A NEW UNIQUE USERNAME" })
        }

        const hashed_password = await bcrypt.hash(password.trim(), 10);


        // INSERT NEW USER INTO DB
        const newUser = await pool.query(
            "INSERT INTO users (first_name, last_name, username, password_hash) VALUES ($1, $2, $3, $4) RETURNING user_id, username",
            [fname.trim(), lname.trim(), username.trim(), hashed_password]
        ); // insert the item and info into the DB

        if (req.session) {
            req.session.userId = newUser.rows[0].user_id;
        }

        res.status(201).json(newUser.rows[0]) // return the inserted item
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error during registration" });
    }

});


// LOGIN EXISTING USER -- POST
app.post("/api/login", async (req, res) => {

    try {
        const { username, password } = req.body; // parse out item info from the request

        if (!username || !password) {
            return res.status(400).json({ message: "ERROR: USERNAME AND PASSWORD ARE REQUIRED" });
        }

        const lookUpUser = await pool.query(
            "SELECT * FROM users WHERE username=$1",
            [username]
        ); // insert the item and info into the DB

        if (lookUpUser.rowCount === 0) {
            return res.status(400).json({ message: "ERROR: NO MATCHING USERNAME OR PASSWORD FOUND. CHECK YOUR ENTRY" })
        }

        const user = lookUpUser.rows[0];
        const passwordMatch = await bcrypt.compare(password, user.password_hash)

        if (!passwordMatch) {
            return res.status(400).json({ message: "ERROR: NO MATCHING USERNAME OR PASSWORD FOUND. CHECK YOUR ENTRY" })
        }

        if (req.session) {
            req.session.userId = user.user_id
        }

        return res.json({
            user_id: user.user_id,
            fname: user.first_name,
            lname: user.last_name,
            username: user.username,
        })

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error on login" });
    }

});

// LOGOUT USER - POST
app.post("/api/logout", async (req, res) => {
    if (!req.session) {
        res.clearCookie("connect.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
        });
        return res.json({ message: 'LOGGED OUT SUCCESSFULLY' });
    }

    req.session.destroy((err) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json({ message: "ERROR: SERVER ERROR DURING LOGOUT" });
        }

        res.clearCookie("connect.sid", {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
        });

        return res.json({ message: 'LOGGED OUT SUCCESSFULLY' });

    });
});

// SESSION VERIFICATION
app.get("/api/me", async (req, res) => {
    if (!req.session || !req.session.userId) {
        return res.json({ user: null });
    }

    try {
        const result = await pool.query(
            "SELECT user_id, first_name, last_name, username FROM users WHERE user_id = $1",
            [req.session.userId]
        );

        if (result.rowCount === 0) {
            return res.json({ user: null });
        }

        return res.json({ user: result.rows[0] });
    } catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: "SSERVER ERROR CHECKING SESSION" });
    }
});

// APP LISTENING
app.listen(5005, () => {
    console.log("!!!server started on port 5005!!!")
});