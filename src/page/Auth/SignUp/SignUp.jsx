import React, { useState } from "react";
import "./signUpStyles.css";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { useUserProfile } from "../../../context/UserProfileContext";
import axios from "axios";
import { useSnackbar } from 'notistack';

function SignUp() {
  const { enqueueSnackbar } = useSnackbar();

  const [apiProvider, setApiProvider] = useState("azure-openai");
  const navigateTo = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedAIModel, setSelectedAIModel] = useState("azure-openai");

  //context
  const { setUserProfile } = useUserProfile();

  const handleSelectChange = (event) => {
    setApiProvider(event.target.value);
    setSelectedAIModel(event.target.value);
  };

  const generateTimestampID = () => {
    const timestamp = Date.now().toString(); // Get current timestamp
    const randomChars = Math.random().toString(36).substr(2, 5); // Generate random characters
    return timestamp + randomChars; // Combine timestamp and random characters
  };
  const generateUniqueID = () => {
    return uuidv4();
  };

  const handleEmailChange = (value) => {
    setEmail(value);
  };

  const isValidEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const resetForm = () => {
    setEmail("");
    setApiKey("");
    setResourceName("");
    setDeploymentName("");
  };

  const handleRegisterUser = async () => {

    console.log("RegisterUser");

    if (!email || !password) {
      enqueueSnackbar("Email and password are required.",{ variant: "error", autoHideDuration: 3000})
      return;
    }

    if (!isValidEmail(email)) {
      console.error("Invalid email address");
    enqueueSnackbar("Invalid email",{ variant: "error", autoHideDuration: 3000})
      return;
    }

    const instancId = generateTimestampID();
    const userId = generateUniqueID();

    const data = {
      id: instancId,
      userId: userId,
      email: email,
      password: password,
    };

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      data: data,
      url: "http://localhost:4500/users",
    };

    try {
      const response = await axios(options);
      
      localStorage.setItem("isLoggedIn", "true");
      setUserProfile(response.data);
      navigateTo("/api-registration");

      enqueueSnackbar("User registered successfully", { variant: "success", autoHideDuration: 3000});

    } catch (error) {
      console.error("Error submitting User:", error);
      
      enqueueSnackbar("User registration failed", { variant: "error", autoHideDuration: 3000});
    }
  };

  return (
    <div className="registration-container">
      {/************  navbar ***************/}

      <div className="registration-form">
        <div className="header">
          <div className="text"> Sign Up Account</div>
        </div>

        <div className="input-div">
          <input
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="input-div">
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="submit-div">
          <button onClick={handleRegisterUser} className="submit-button">
            Sign Up
          </button>
        </div>

        <div className="signed-in">
          <p> Already have an account? </p>
          <button onClick={() => navigateTo("/signin")}>Sign In</button>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
