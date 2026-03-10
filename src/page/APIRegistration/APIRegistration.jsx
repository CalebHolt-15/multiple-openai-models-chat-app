import React, { useState } from "react";
import "./apiRegistrationStyles.css";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { useUserProfile } from "../../context/UserProfileContext";
import axios from "axios";

function APIRegistration() {
  const [apiProvider, setApiProvider] = useState("azure-openai");
  const navigateTo = useNavigate();
  const [email, setEmail] = useState("");
  const [apiKey, setApiKey] = useState(""); //4ad5808a36af401e83213f2ec9d77d65
  const [resourceName, setResourceName] = useState(""); //aoai-hackathon-warlocks-a
  const [deploymentName, setDeploymentName] = useState(""); //hackathon
  const [selectedAIModel, setSelectedAIModel] = useState("azure-openai");

  //context
  const { userProfile, setAIModels, setCurrentAI } = useUserProfile();

  const selectOptions = [
    "azure-openai",
    "openai",
    "gemini-openai",
    "perplexityAI",
    "chatSonicAI",
    "githubCopilot",
  ];

  const handleSelectChange = (event) => {
    setApiProvider(event.target.value);
    setSelectedAIModel(event.target.value);
  };

  const generateUniqueID = () => {
    return uuidv4();
  };
  const generateTimestampID = () => {
    const timestamp = Date.now().toString(); // Get current timestamp
    const randomChars = Math.random().toString(36).substr(2, 5); // Generate random characters
    return timestamp + randomChars; // Combine timestamp and random characters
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

  const handleAddAIModel = async () => {
    console.log("handleAddAIModel");

    // if (!isValidEmail(email)) {
    //   console.error("Invalid email address");
    //   return;
    // }

    // const userId = generateUniqueID();
    const aiModelId = generateUniqueID();
    const instanceId = generateTimestampID();

    const data = {
      id: instanceId,
      userId: userProfile.userId,
      email: userProfile.email,
      aiModelID: aiModelId,
      aiModelName: selectedAIModel,
      apiKey: apiKey,
      ...(selectedAIModel === "azure-openai" && {
        resourceName: resourceName,
      }),
      ...(selectedAIModel === "azure-openai" && {
        deploymentName: deploymentName,
      }),
    };

    const options = {
      method: "POST",
      headers: {
        "Content-type": "Application/json",
      },
      data: data,
      url: "http://localhost:4500/userWithModel",
    };

    try {
      const response = await axios(options);
      console.log("//response", response.data);

      setAIModels([response.data]); //*****wrap this in array
      setCurrentAI(response.data)
      navigateTo("/");
      // return response.data;
    } catch (error) {
      console.error("Error submitting User:", error);
    }
  };

  console.log("====================================");
  console.log("selectedAIModel", selectedAIModel);
  // console.log("userProfile", userProfile);
  console.log("====================================");

  return (
    <div className="registration-container">
      {/************  navbar ***************/}

      <div className="registration-form">
        <div className="header">
          <div className="text"> Register API Account</div>
        </div>

        <div className="div-select">
          <div className="div-select-text">Please select your API model</div>
          <select
            className="select"
            value={apiProvider}
            onChange={handleSelectChange}
          >
            {selectOptions.map((AIModel) => (
              <option value={AIModel} key={AIModel}>
                {AIModel}
              </option>
            ))}
          </select>
        </div>

        {apiProvider === "azure-openai" && (
          <>
            {/* <div className="input-div">
              <input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div> */}
            <div className="input-div">
              <input
                placeholder="API Key"
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            <div className="input-div">
              <input
                placeholder="Resource Name"
                type="text"
                value={resourceName}
                onChange={(e) => setResourceName(e.target.value)}
              />
            </div>
            <div className="input-div">
              <input
                placeholder="Deployment Name"
                type="text"
                value={deploymentName}
                onChange={(e) => setDeploymentName(e.target.value)}
              />
            </div>
          </>
        )}

        {apiProvider === "openai" && (
          <>
            {/* <div className="input-div">
              <input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div> */}
            <div className="input-div">
              <input
                placeholder="API Key"
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
          </>
        )}

        {apiProvider === "gemini-openai" && (
          <>
            {/* <div className="input-div">
              <input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div> */}
            <div className="input-div">
              <input
                placeholder="API Key"
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="submit-div">
          <button onClick={handleAddAIModel} className="register-button">
            Register API Account
          </button>

          {/* <button className="submit-button">Sign In</button> */}
        </div>

        {/* <div className="signed-in">
          <p> Already have an API account? </p>
          <button onClick={() => navigateTo("/")}>Go to Home Page</button>
        </div> */}
      </div>
    </div>
  );
}

export default APIRegistration;
