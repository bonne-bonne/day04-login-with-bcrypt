// ======== Package Imports ========= //
import express from 'express';
import mysql from 'mysql2';
import dotenv from 'dotenv';
import cors from 'cors';
import bcrypt from 'bcrypt';

// Enable express
const app = express();
dotenv.config();

// ========== Middleware ============= //
app.use(cors());
app.use(express.json());

// Create the connection to the database using pool
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD, // your password for root
  database: process.env.MYSQL_DATABASE, // database name
  waitForConnections: true,
  connectionLimit: 1,
  queueLimit: 0,
});

//============ API ENDPOINTS ==============//
// Root endpoint
app.get("/", (req, res) => {
  console.log("/ endpoint was hit 🎯");

  pool.query(`SELECT * FROM team_mate`, (err, result) => {
    if (err) {
      // HANDLE ERROR
      console.log("Database error:", err);
      return res.status(500).json({errorMessage: "An error occurred while fetching data from the database.", error: err});
    } else {
      // SEND BACK DATA
      res.json(result);
    }
  });
});


// ========================================//
//             Login endpoint
// ========================================//
app.post('/api/login', (req, res) => {
    console.log("The /api/login endpoint was hit 🎯");
    console.log(req.body); // e.g { email: 'rob@dvds.com', password: 'rob123' }

    // STORING VALUES FROM THE FRONTEND
    const email = req.body.email; // e.g "rob@dvds.com"
    const password = req.body.password; // e.g. "123"
    // const { email, password } = req.body; // This can also be done with object destructuring

    // THE QUERY
    const query = `SELECT name, id, password FROM team_mate WHERE email = ?;` // Use a prepared statement like this instead

    // QUERYING THE DATABASE
    pool.execute(query, [email], (err, result) => {
      // HANDLING ANY ERRORS - with the database 
      if (err) {
        console.log(err);
        return res.status(500).json({ errorMessage: "Error fetching data", error: err })
      }

      // Console log the result to see what we get back from the DB
      console.log("The query result:", result);

      // HANDLING THE RESULT
      // If it was successful we will get back an array with the data e.g. [{id: 1, name: "Billy", email: "rob@dvds.com", password: "123"}]
      // If it was unsuccessful we will get back an empty array, which has a length of 0 - this is how we can choose what status to send back

      // Unsuccessful login - we are returned an empty array
      if (result.length === 0) {
        return res.sendStatus(401); // e.g. no match found, incorrect login details
      }

      // The email was found in the DB, so now compare the hashed DB password with the user entered one
    bcrypt.compare(password, result[0].password, (err, result) => {
      if (result) {
        // Successful login - the user password and hashed DB password were a match
        return res.sendStatus(200);
      } else {
        // Failed login - there was no match with the passwords
        return res.sendStatus(401);
      }
    })

      // ===== Comment this out, this success is handled inside bcrypt ===== //
      // Successful login - we are returned an array with an object
      // if (result.length >= 1) {
      //   return res.sendStatus(200); // e.g. match found
      // }

      console.log(result);
    })
})

// ========================================//
//             Signup endpoint
// ========================================//
// API: Sign up
// Sign up a new user
  app.post('/api/signup', (req, res) => {
  console.log("The /api/signup endpoint was hit 🎯");
  console.log(req.body); // e.g { email: 'rob@dvds.com', password: 'password123' }

  // STORING VALUES FROM THE FRONTEND
  const email = req.body.email; // e.g "rob@dvds.com"
  const password = req.body.password; // e.g. "password123"

  // THE QUERY
  const queryCheckUser = `SELECT email FROM team_mate WHERE email = ?` // Use a prepared statement to insert the values
  const queryInsertUser = `INSERT INTO team_mate (email, password) VALUES (?, ?)` // Use a prepared statement to insert the values

  // QUERYING THE DATABASE
  // First we need to see if a user already exists with that email
  pool.execute(queryCheckUser, [email], (err, result) => {
    // HANDLING ANY ERRORS - with the database 
    if (err) {
      console.log(err);
      return res.status(500).json({ errorMessage: "Error fetching data", error: err })
    }

    // Console log the result to see what we get back from the DB
    console.log("The query result:", result);

    // HANDLING THE RESULT
    // Unsuccessful - there is a user with this email already - we will get an array with an email e.g. [{email: "rob@dvds.com"}]
    if (result.length > 0) {
      return res.sendStatus(409); // e.g. conflict - user already exists
    }

    // Successful - insert the details into the database
    // First we need to hash the password before entering it
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      // Error when hashing
      if (err) {
        return console.log(err);
      }

      // Nested pool.execute that will insert the hashed password and email into the database
      pool.execute(queryInsertUser, [email, hashedPassword], (err, result) => {
        // Handle the error while inserting 
        if (err) {
          return console.log(err)
        }

        // Send back a status to stay it was successfully entered
        return res.sendStatus(201);
      })
    })
    

  })
})


//============= PORT =================//
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Server is alive on http://localhost:${PORT}`);
  })
  .on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.log("Port is already in use");
    } else {
      console.log("Server Error", error);
    }
  });
