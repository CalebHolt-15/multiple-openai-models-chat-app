import React, { useEffect, useState } from "react";
import OpenAISimple from "../../components/OpenAI/OpenAISimple";
import "./styles.css";
import AzureOpenAISimple from "../../components/AzureOpenAI/AzureOpenAISimple";
import GeminiOpenAISimple from "../../components/GeminiAI/GeminiAISimple";
import { IoIosLogOut } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { useUserProfile } from "../../context/UserProfileContext";
import APIRegistrationModal from "../../components/Modal/APIRegistrationModal/APIRegistrationModal";
import axios from "axios";

const HomePage = () => {
  console.log("HomePage");
  // context
  const { userProfile, aiModels, setAIModels, currentAI, setCurrentAI } =
    useUserProfile();
  // context
  const [selectedAIModel, setSelectedAIModel] = useState(
    aiModels ? aiModels[0] : "none" //CHANGE THIS TO 0
  );
  const [apiProvider, setApiProvider] = useState(
    selectedAIModel ? selectedAIModel.aiModelName : currentAI?.aiModelName
  );
  const navigateTo = useNavigate();
  const [registeredAIModels, setRegisteredAIModels] = useState([]);
  const [openAPIRegistrationModal, setOpenAPIRegistrationModal] =
    useState(false);

  // setCurrentAI(selectedAIModel);

  const [chatDataAcToModel, setChatDataAcToModel] = useState(null);

  // const handleSelectChange = (event) => {
  //   setApiProvider(event.target.value);
  // };
  const handleSelectAIModel = (selectedModel) => {
    setApiProvider(selectedModel.aiModelName);
    setSelectedAIModel(selectedModel);
    setCurrentAI(selectedModel);
    console.log(
      "💕💕💕selectedModel",
      selectedModel
      // selectedModel.aiModelName
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("aiModels");
    localStorage.removeItem("userProfile");
    localStorage.removeItem("currentAI");
    navigateTo("/signin");
  };

  useEffect(() => {
    // console.log("useEffect triggered");

    const fetchRegisteredAIModels = async () => {
      console.log("fetchRegisteredAIModels");

      const options = {
        method: "GET",
        headers: {
          "Content-type": "Application/json",
        },
        url: `http://localhost:4500/userWithModel?userId=${userProfile?.userId}`,
      };

      try {
        const response = await axios(options);
        // console.log("👍👍👍response", response.data);

        setAIModels(response.data);
      } catch (error) {
        console.error("Error submitting User:", error);
      }
    };
    fetchRegisteredAIModels();
  }, []);

  // useEffect(() => {
  //   const handleFetchDataAccToModel = async () => {
  //     console.log("handleFetchDataAccToModel");

  //     const options = {
  //       method: "GET",
  //       headers: {
  //         "Content-type": "Application/json",
  //       },
  //       url: `http://localhost:4500/saveChats?aiModelName=${selectedAIModel.aiModelName}&userId=${userProfile.userId}`,
  //     };

  //     try {
  //       const response = await axios(options);
  //       console.log("➡️response", response.data);
  //       setChatDataAcToModel(response.data)
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //   };

  //   handleFetchDataAccToModel();
  // }, [selectedAIModel?.aiModelName, userProfile?.userId]);

  // console.log("////registeredAIModels", registeredAIModels);
  // console.log("////userProfile", userProfile);
  // console.log("➡️➡️apiProvider", apiProvider);
  // console.log("➡️➡️selectedAIModel", selectedAIModel);
  // console.log("chatDataAcToModel", chatDataAcToModel);

  return (
    <div className="homepage-container">
      {/************  navbar ***************/}
      <div className="navbar-container">
        {openAPIRegistrationModal && (
          <APIRegistrationModal
            setOpenAPIRegistrationModal={setOpenAPIRegistrationModal}
            openAPIRegistrationModal={openAPIRegistrationModal}
            setApiProvider={setApiProvider}
            apiProvider={apiProvider}
            // gptResponseData={gptResponseData}
          />
        )}

        <div className="newAIModel">
          <button onClick={() => setOpenAPIRegistrationModal(true)}>
             + Add new AI Model 
          </button>
          </div>

          <div className="navbar-div">
            <div>
              <p>Choose you AI model</p>
            </div>

            <div className="select-div">
              <select
                className="select"
                value={apiProvider}
                onChange={(e) => {
                  const selectedModel = JSON.parse(
                    e.target.selectedOptions[0].getAttribute("data-model")
                  );
                  handleSelectAIModel(selectedModel);
                }}
              >
                {aiModels?.map((model) => (
                  <option
                    key={model.aiModelID}
                    value={model.aiModelName}
                    data-model={JSON.stringify(model)}
                  >
                    {model.aiModelName}
                  </option>
                ))}
              </select>
            </div>
          </div>

        <div className="logout-div">
          <div className="username">{userProfile.email}</div>
          <p onClick={handleLogout}>Log Out</p>
          <div className="logout">
            <IoIosLogOut className="logout-icon" onClick={handleLogout} />
          </div>
        </div>
        {/* </div> */}
      </div>

      {apiProvider.startsWith("openai") && (
        <OpenAISimple selectedAIModel={selectedAIModel} />
      )}
      {apiProvider.startsWith("azure-openai") && (
        <AzureOpenAISimple selectedAIModel={selectedAIModel} />
      )}
      {apiProvider.startsWith("gemini-openai") && (
        <GeminiOpenAISimple selectedAIModel={selectedAIModel} />
      )}
    </div>
  );
};

export default HomePage;
