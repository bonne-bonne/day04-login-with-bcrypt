// =========== IMPORTS ========= //
import './App.css';
import { useState } from 'react';

function App() {
  const [emailLogin, setEmailLogin] = useState(); // What the user types into the email box
  const [passwordLogin, setPasswordLogin] = useState(); // What the user types into the password box
  const [messageToRender, setMessageToRender] = useState(); // Message to say if the login was successful or not

  // ====== Function to login the user ====== //
  function handleLogin (e) {
    e.preventDefault();
    console.log("Login testing")
    
    // fetch to send the login info to the backend and database
    fetch("http://localhost:4000/api/login", {
      method: "POST",
      body: JSON.stringify({ email: emailLogin, password: passwordLogin }),
      headers: { "Content-Type": "application/json" }
    })
    .then((res) => {
      console.log(res)

      // Successful login
      if (res.status === 200){
        console.log("Successful login")
        setMessageToRender(<span style={{color: "aqua", textAlign: "center"}}>You logged in! 🥳</span>)
      }

      // Unsuccessful login - no email match
      if (res.status === 404) {
        console.log("Login failed")
        setMessageToRender(<span style={{color: "red", textAlign: "center"}}>No user with that email 🥺</span>)
        throw new Error("Your email was incorrect"); // We can throw an error that the catch block will pick up
      }

      // Unsuccessful login
      if (res.status === 401) {
        console.log("Login failed")
        setMessageToRender(<span style={{color: "red", textAlign: "center"}}>Your password was incorrect 🥺</span>)
        throw new Error("Password was incorrect"); // We can throw an error that the catch block will pick up
      }

    })
    .catch((error) => console.error(error))

  }
 
   // ====== Function to login the user ====== //
   function handleSignup (e) {
    e.preventDefault();
    console.log("Login testing")
    
    // fetch to send the login info to the backend and database
    fetch("http://localhost:4000/api/signup", {
      method: "POST",
      body: JSON.stringify({ email: emailLogin, password: passwordLogin }),
      headers: { "Content-Type": "application/json" }
    })
    .then((res) => {
      console.log(res)

      // Successful login
      if (res.status === 201){
        console.log("Successfully created user")
        setMessageToRender(<span style={{color: "aqua", textAlign: "center"}}>New User Created! 🥳</span>)
      }

      // Unsuccessful login - user with that email exists
      if (res.status === 409) {
        console.log("Signup failed")
        setMessageToRender(<span style={{color: "red", textAlign: "center"}}>User with that email already exists 🥺</span>)
        throw new Error("A user with that email already exists, choose another or login"); // We can throw an error that the catch block will pick up
      }

    })
    .catch((error) => console.error(error))

  }

  return (
    <>
      <h1>Full Stack Login Form</h1>

      {/* ===== FORM ELEMENTS ===== */}
      <form className='form'>
        {/* Email text box */}
        <label>Email:</label>
        {/* <input type='email' className='textbox' name="email" onChange={handleInput} /> */}
        <input type='email' className='textbox' name="email" onChange={(e) => setEmailLogin(e.target.value)} />
        <br />

        {/* Password text box */}
        <label>Password:</label>
        {/* <input type="password" className='textbox' name="password" onChange={handleInput} /> */}
        <input type="password" className='textbox' name="password" onChange={(e) => setPasswordLogin(e.target.value)} />
        <br />

        {/* Submit button */}
        <button name="login" type="submit" onClick={handleLogin}>Login</button>
        <br />
        <button name="signup" type="submit" onClick={handleSignup}>Signup</button>
        <br />
        {messageToRender}

      </form>
    </>
  )
}

export default App
