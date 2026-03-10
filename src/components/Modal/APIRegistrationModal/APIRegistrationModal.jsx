import React, { useEffect, useState } from "react";
import "./apiRegistrationModalStyles.css";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
// import { useUserProfile } from "../../context/UserProfileContext";
import axios from "axios";
import { useUserProfile } from "../../../context/UserProfileContext";
import { useSnackbar } from 'notistack';


const APIRegistrationModal = ({
  setOpenAPIRegistrationModal,
  apiProvider,
  setApiProvider,
}) => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [apiProvider2, setApiProvider2] = useState("Choose any");
  const navigateTo = useNavigate();
  const [email, setEmail] = useState("");
  const [apiKey, setApiKey] = useState(""); //4ad5808a36af401e83213f2ec9d77d65
  const [resourceName, setResourceName] = useState(""); //aoai-hackathon-warlocks-a
  const [deploymentName, setDeploymentName] = useState(""); //hackathon
  const [selectedAIModel, setSelectedAIModel] = useState("Choose any"); //here
  const [aiModelSameName, setAIModelSameName] = useState([]);
  const [modalClosedWithNoAction, setModalClosedWithNoAction] = useState(false);

  //context
  const { userProfile, setAIModels, setLatestAddedAIModelId, currentAI, setCurrentAI, setClearChat } = useUserProfile();

  const selectOptions = [
    "Choose any",
    "azure-openai",
    "openai",
    "gemini-openai",
    "perplexityAI",
    "chatSonicAI",
    "githubCopilot",
  ];

  const existingAIModelsForCurrentUser = localStorage.getItem("aiModels");
  console.log(
    "existingAIModelsForCurrentUser",
    JSON.parse(existingAIModelsForCurrentUser)
  );

  const aiData = JSON.parse(existingAIModelsForCurrentUser);

  console.log("aiData", aiData);

  const handleSelectChange = (event) => {
    setApiProvider2(event.target.value);
    console.log("😁handleSelectChange", event.target.value);

    const selectedModelName = event.target.value;

    // Check if selectedModelName is equal to any aiModelName in aiData
    const foundModelCount = aiData.filter((model) =>
      model.aiModelName.startsWith(selectedModelName)
    ).length;

    console.log("foundModelCount", foundModelCount);

    if (foundModelCount > 0) {
      setSelectedAIModel(`${selectedModelName}-${foundModelCount}`);
      setApiProvider(`${selectedModelName}-${foundModelCount}`);
    } else {
      setSelectedAIModel(selectedModelName);
      setApiProvider(selectedModelName);
    }
    setApiProvider2(selectedModelName);
  
  };

  console.log("//selectedAIModel", selectedAIModel);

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

  // {
  //   aiData.map(aiModel =>setAIModelSameName(aiModel.aiModelName))
  // }

  // useEffect(() => {
  //   aiData.map(aiModel =>setAIModelSameName(aiModel.aiModelName))
  // }, [])

  const handleAddNewAIModel = async () => {
    // console.log("handleAddNewAIModel");

    const aiModelId = generateUniqueID();
    const instanceId = generateTimestampID();

    const data = {
      id: instanceId,
      userId: userProfile.userId,
      email: userProfile.email,
      aiModelID: aiModelId,
      aiModelName: selectedAIModel,
      apiKey: apiKey,
      ...(selectedAIModel.startsWith("azure-openai") && {
        resourceName: resourceName,
      }),
      ...(selectedAIModel.startsWith("azure-openai") && {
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
      console.log("///response", response.data);

      setOpenAPIRegistrationModal(false);
      setAIModels((prevAIModels) => [...prevAIModels, response.data]);
      setLatestAddedAIModelId(response.data)
      setCurrentAI(response.data)
      setClearChat(true)
      // navigateTo("/");

      enqueueSnackbar("AI model added successfully", { variant: "success", autoHideDuration: 3000});

      return response.data;

    } catch (error) {
      console.error("Error submitting User:", error);
      enqueueSnackbar("Failed to add AI model", { variant: "error", autoHideDuration: 3000});
    }
  };

  console.log("aiModelSameName", aiModelSameName);

  // console.log("====================================");
  // console.log("selectedAIModel", selectedAIModel);
  // // console.log("userProfile", userProfile);
  // console.log("====================================");

  return (
    <div className="apiRegModalBackground">
      {/* <div className="apiRegModalContainer"> */}

      <div className="apiRegModalContainer2">
        <div className="titleCloseBtn">
          <h4>Register new API Account</h4>
          <button
            className=""
            onClick={() => {
              setOpenAPIRegistrationModal(false);
              setModalClosedWithNoAction(true)
            }}
          >
            X
          </button>
        </div>
        {/* <div className="header">
            <div className="text"> Register API Account</div>
          </div> */}

        <div className="div-select">
          <div className="div-select-text">Please select your API model</div>
          <select
            className="select1"
            value={apiProvider2}
            onChange={handleSelectChange}
          >
            <option value="" disabled hidden>
              Choose any
            </option>
            {selectOptions.map((AIModel) => (
              <option value={AIModel} key={AIModel}>
                {AIModel}
              </option>
            ))}
          </select>
        </div>

        {apiProvider2 === "azure-openai" && (
          <>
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

        {apiProvider2 === "openai" && (
          <>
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

        {apiProvider2 === "gemini-openai" && (
          <>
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

        <div className="submit-div2">
          <button
            onClick={handleAddNewAIModel}
            disabled={!apiKey}
            className={
              apiProvider2 === "azure-openai"
                ? !apiKey || !resourceName || !deploymentName
                  ? "disabled-button"
                  : ""
                : !apiKey
                ? "disabled-button"
                : ""
            }
          >
            Register API Account
          </button>

          {/* <button className="submit-button">Sign In</button> */}
        </div>

        {/* <div className="signed-in">
          <p> Already have an API account? </p>
          <button onClick={() => navigateTo("/")}>Go to Home Page</button>
        </div> */}
      </div>
      {/* </div> */}
    </div>
  );
};

export default APIRegistrationModal;
