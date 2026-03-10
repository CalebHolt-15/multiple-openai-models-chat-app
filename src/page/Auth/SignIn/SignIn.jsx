import React, { useState } from "react";
import "./signInStyles.css";
import { useNavigate } from "react-router-dom";
import { useUserProfile } from "../../../context/UserProfileContext";
import { SnackbarProvider, enqueueSnackbar, useSnackbar } from "notistack";
import axios from "axios";

function SignIn() {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [apiProvider, setApiProvider] = useState("azure-openai");
  const navigateTo = useNavigate();
  const [loggingInEmail, setLoggingInEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userId, setUserId] = useState("");

  //context
  const { setUserProfile, aiModels, setCurrentAI } = useUserProfile();

  //these should come from DataBase
  // const reqisteredAPIs = [
  //   { value: "azure-openai", label: "Azure OpenAI" },
  //   { value: "openai", label: "OpenAI" },
  //   { value: "gemini-openai", label: "Gemini OpenAI" },
  //   { value: "perplexity-ai", label: "Perplexity AI" },
  // ];

  const handleSignIn = async () => {
    const options = {
      method: "GET",
      url: "http://localhost:4500/users",
      headers: {
        "Content-Type": "application/json",
      },
    };

    try {
      const response = await axios(options);
      // console.log(response.data);

      const userData = response.data.find(
        (userFromDb) => userFromDb.email === loggingInEmail
      );
      // console.log("userData", userData);


      if (!userData) {
        enqueueSnackbar("User not found", {
          variant: "error",
          autoHideDuration: 3000,
        });
        return;
      }

      if (userData.password !== password) {
        enqueueSnackbar("Password not match", {
          variant: "error",
          autoHideDuration: 3000,
        });
        return;
      }

      setUserProfile(userData);
      localStorage.setItem("isLoggedIn", "true");
      setCurrentAI(aiModels ? aiModels[0] : "none");
      navigateTo("/");

    } catch (error) {
      console.error("Error fetching user data:", error);
      enqueueSnackbar("Failed to loggin", {
        variant: "error",
        autoHideDuration: 3000,
      });
    }

    //  try {
    //    const response = await fetch('http://localhost:4500/users')
    //    const users = await response.json()
    //    console.log(response);

    //    const userData = users.find(userFromDb => userFromDb.email === loggingInEmail)

    //    if (!userData) {
    //     console.log("user not found");
    //     return;
    //    }

    //    if (userData.password !== password) {
    //     console.log("Incorrect Password")
    //     return;
    //    }

    //    setUserProfile(userData)
    //    localStorage.setItem("isLoggedIn","true")
    //    setCurrentAI(aiModels ? aiModels[0] : "none")
    //    navigateTo("/")

    //  } catch (error) {
    //   console.error('Error fetching user data:', error);
    //  }
  };

  return (
    <div className="registration-container">
      {/************  navbar ***************/}

      <div className="registration-form">
        <div className="header">
          <div className="text"> Sign In</div>
        </div>

        <>
          <div className="input-div">
            <input
              type="email"
              placeholder="Email"
              onChange={(e) => setLoggingInEmail(e.target.value)}
            />
          </div>
          <div className="input-div">
            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </>

        <div className="submit-div">
          <button className="submit-button" onClick={handleSignIn}>
            Sign In
          </button>
        </div>

        <div className="signed-in">
          <p> Don't have an account? </p>
          <button onClick={() => navigateTo("/signup")}>Sign Up</button>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
