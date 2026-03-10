import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
// import "../../App.css";
import "./geminiAISimpleStyles.css";
import { useUserProfile } from "../../context/UserProfileContext";
import { v4 as uuidv4 } from "uuid";
import FeedbackModal from "../Modal/FeedbackModal/FeedbackModal";
import { useSnackbar } from "notistack";


const GeminiOpenAISimple = ({ selectedAIModel }) => {
const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [chatDataAcToModel, setChatDataAcToModel] = useState("");

  // const [responseContent, setResponseContent] = useState([]);
  const [responseContent, setResponseContent] = useState(
    chatDataAcToModel && chatDataAcToModel
  );

  const generateUniqueUUID = (selectedAIModel) => {
    return uuidv4();
  };
  const [currentTitleId, setCurrentTitleId] = useState(generateUniqueUUID());

  const [userInput, setUserInput] = useState("");
  const [geminiAPIKey, setGeminiAPIKey] = useState(
    ""
  ); 
  const [prevChats, setPrevChats] = useState([]);
  const [currentTitle, setCurrentTitle] = useState(null);
  const feedRef = useRef(null);

  const [isDisliked, setIsDisliked] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [gptResponseData, setGptResponseData] = useState(null);

  const [clickedTitleName, setClickedTitleName] = useState(null);
  const [clickedTitleId, setClickedTitleId] = useState(null);

  //context
  const { latestAddedAIModelId, currentAI, userProfile } = useUserProfile();
  console.log("🔥selectedAIModel:", selectedAIModel);
  console.log("🔥latestAddedAIModelId:", latestAddedAIModelId);
  console.log("🔥currentAI:", currentAI);

  //context

  const generateUniqueId = () => {
    const timestamp = new Date().getTime(); // Get current timestamp
    const random = Math.floor(Math.random() * 10000); // Generate random number
    return timestamp + "-" + random; // Concatenate timestamp and random number
  };

  const handleLike = (id) => {
    console.log("Liked a response with id:", id);
  };
  const handleDislike = (data) => {
    setIsDisliked(!isDisliked);
    setOpenModal(true);
    setGptResponseData(data);
  };

  const createNewChat = () => {
    // setResponseContent(null);
    setUserInput("");
    setCurrentTitle(null);
    setCurrentTitleId(generateUniqueUUID());

    setClickedTitleId(null);
    setClickedTitleName(null);
  };

  const handleClickPrevChat = (titleName, titleId) => {
    // setResponseContent(null);
    setCurrentTitle(titleName);
    setUserInput("");
    setClickedTitleId(titleId);
    setClickedTitleName(titleName);
  };

  function convertMarkdownToHTML(markdownText) {
    // Replace '**' with empty string to remove bold formatting
    let htmlText = markdownText.replace(/\*\*(.*?)\*\*/g, "$1");

    // Replace '\n\n' with '<br>' tags for new lines
    htmlText = htmlText.replace(/\n\n/g, " ");

    // Replace '*' with empty string to remove bold formatting (assuming '*' is used for bold in Markdown)
    htmlText = htmlText.replace(/\*(.*?)\*/g, "$1");

    return htmlText;
  }

  const makeRequest = async () => {
    console.log("gemini-makeRequest");

    const requestData = {
      contents: [
        {
          parts: [
            {
              text: userInput,
            },
          ],
        },
      ],
    };

    const apiUrl = `${
      import.meta.env.VITE_REACT_APP_BASE_URL
    }/gemini-openai?key=${currentAI.apiKey}`;

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      data: { requestData },
      // withCredentials: true, //causes cors block
      url: apiUrl,
    };

    try {
      const response = await axios(options);
      // console.log("//response:", response.data);
      console.log("//response:", response.data.candidates[0]);

      // setResponseContent({ ...response.data, id: newId });
      setUserInput("");

      SaveChats(response.data.candidates[0]);
      // setResponseContent(response.data.candidates[0].content.parts[0].text);
      // console.log("//😁😁😁", response.data.candidates[0].content.role);
      // console.log("//😁😁😁", response.data.candidates[0].content.parts[0].text);
      // setPrevChats(response.data.choices[0].message);
    } catch (error) {
      console.error("Error:", error);
      enqueueSnackbar("Cannot make request", { variant: "error", autoHideDuration: 3000});
    }
  };

  const SaveChats = async (responseData) => {
    console.log("SaveChats");

    const titleId = generateUniqueUUID();

    const data1 = {
      id: generateUniqueId(),
      userId: userProfile.userId,
      email: userProfile.email,
      aiModelID: currentAI ? currentAI.aiModelID : selectedAIModel.aiModelID, //,
      aiModelName: currentAI
        ? currentAI.aiModelName
        : selectedAIModel.aiModelName,
      // chatId: responseData && responseData?.id,
      title: {
        titleId: clickedTitleId ? clickedTitleId : currentTitleId,
        title: clickedTitleName ? clickedTitleName : userInput,
        // titleId: currentTitleId && currentTitleId : currentTitleId,
        // title: currentTitle ? currentTitle : userInput,
      },
      role: responseData?.content.role,
      userQuestion: userInput,
      content: responseData?.content.parts[0].text.replace(/\*/g, ''),
      timestamp: new Date().toISOString(),
    };

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      url: "http://localhost:4500/saveGeminiChats",
      data: data1,
      // data: currentChat,
      // withCredentials: true, //causes cors block
    };

    try {
      const response = await axios(options);
      console.log("//saved-chats-response:", response.data);

      const newId = generateUniqueId();
      setClickedTitleId(response.data.title.titleId);
      setClickedTitleName(response.data.title.title);

      setResponseContent({ ...response.data });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    const handleFetchDataAccToModel = async () => {
      console.log("handleFetchDataAccToModel");

      const options = {
        method: "GET",
        headers: {
          "Content-type": "Application/json",
        },
        url: `http://localhost:4500/saveGeminiChats?aiModelName=${currentAI.aiModelName}&userId=${userProfile.userId}`,

        // url: `http://localhost:4500/saveGeminiChats?aiModelName=${selectedAIModel.aiModelName}&userId=${userProfile.userId}`,
      };

      try {
        const response = await axios(options);
        console.log("➡️response", response.data);
        setChatDataAcToModel(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    handleFetchDataAccToModel();
  }, [
    selectedAIModel?.aiModelName,
    userProfile?.userId,
    responseContent,
    currentAI,
  ]);

  useEffect(() => {
    setClickedTitleId(null);
    setClickedTitleName(null);
    setCurrentTitleId(generateUniqueUUID()); //important?
  }, [currentAI, selectedAIModel]);

  const filteredData =
    chatDataAcToModel &&
    chatDataAcToModel.filter((item) => item.title.titleId === clickedTitleId);

  const uniqueTitlesMap = {};
  chatDataAcToModel &&
    chatDataAcToModel.forEach((prev) => {
      if (!uniqueTitlesMap[prev.title.title]) {
        uniqueTitlesMap[prev.title.title] = prev.title.titleId;
      }
    });

  console.log("❤️❤️uniqueTitlesMap", uniqueTitlesMap);

  // console.log("//currentAI", currentAI);
  // console.log("//role", responseContent.candidates[0].content.role);
  // console.log("//text", responseContent.candidates[0].content.parts[0].text);
  // console.log("userInput", userInput);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      // Check if Enter key is pressed without Shift key
      e.preventDefault(); // Prevent default behavior of Enter key (adding new line)
      makeRequest(); // Trigger the submission action
    }
  };

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [filteredData]);

  // console.log("selectedAIModel",selectedAIModel.selectedAIModel.aiModelName);
  // console.log("selectedAIModel",selectedAIModel);
  console.log("currentTitleId", currentTitleId);
  console.log("clickedTitleName", clickedTitleName);
  console.log("clickedTitleId", clickedTitleId);
  console.log("chatDataAcToModel", chatDataAcToModel);
  console.log("filteredData", filteredData);

  function truncateText(text, maxLength) {
    return text.length > maxLength
      ? text.slice(0, maxLength).trim() + "..."
      : text;
  }

  return (
    <div className="gemini-page-container">
      {/************  modal *********************/}
      {openModal && (
        <FeedbackModal
          setOpenModal={setOpenModal}
          openModal={openModal}
          gptResponseData={gptResponseData}
        />
      )}

      {/************  side-bar *********************/}
      <section className="gemini-side-bar">
        <button onClick={createNewChat}> + New chat </button>
        <ul className="gemini-history">
          {Object.keys(uniqueTitlesMap)
            .reverse()
            .map((titleName, index) => (
              <li
                key={index}
                onClick={() =>
                  handleClickPrevChat(titleName, uniqueTitlesMap[titleName])
                }
              >
                {truncateText(titleName, 30)}
              </li>
            ))}
        </ul>

        <nav>
          <div className="gemini-sidebar-icon-container">
            <div className="ai-icon">
              <img
                src="../../../src/assets/google-gemini-icon.png"
                alt="Assistant"
              />
            </div>
            <p>{currentAI ? currentAI.aiModelName : "Gemini AI"}</p>
          </div>
        </nav>

      </section>

      <section className="gemini-main">
        {/************  main area *********************/}
        <ul className="gemini-feed" key={generateUniqueUUID()} ref={feedRef}>
          {filteredData &&
            filteredData.map((chat, index) => (
              <>
                <li key={chat.id} className="user-question">
                  <div className="gemini-role">
                    <div className="ai-icon">
                      <img src="../../../src/assets/user3.png" alt="User" />
                    </div>
                  </div>

                  <div className="like-dislike-wrap">
                    <p className="gemini-content">{chat.userQuestion}</p>
                  </div>
                </li>

                <li className="ai-response" key={index}>
                  <div className="gemini-role1">
                    {chat.role === "model" ? (
                      <div className="ai-icon1">
                        <img
                          src="../../../src/assets/google-gemini-icon.png"
                          alt="Assistant"
                        />
                      </div>
                    ) : (
                      chat.role
                    )}
                  </div>

                  <div className="like-dislike-wrap">
                    <p className="azureai-content">{chat.content}</p>
                    {chat.role === "model" && (
                      <div className="like-dis-div">
                        {/* <button onClick={() => handleLike(chat.id)}>
                          &#x1F44D; Thumbs Up Emoji
                        </button> */}
                        <button onClick={() => handleDislike(chat)}>
                          &#x1F44E; {/* Thumbs Down Emoji */}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              </>
            ))}
        </ul>

        <div className="gemini-bottom-section">
          {/* <div className="gemini-api-container">
            <label className="gemini-api-key-label" htmlFor="geminiAPIKey">
              API Key:
            </label>

            <input
              className="gemini-api-key-area"
              type="text"
              id="geminiAPIKey"
              value={geminiAPIKey && geminiAPIKey}
              onChange={(e) => setGeminiAPIKey(e.target.value)}
              placeholder="Enter your API key"
            />
          </div> */}

          {/* {geminiAPIKey && ( */}
          <div className="gemini-input-constainer">
            <textarea
              className="gemini-chat-area"
              id="userInput"
              value={userInput && userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Enter your message"
              onKeyDown={handleKeyDown} // Call handleKeyDown when a key is pressed
            />

            <div id="submit-icon" onClick={makeRequest}>
              ➢
            </div>
          </div>
          {/* )} */}

          {/* <div className="gemini-input-constainer">
            <textarea className="gemini-chat-area" />
            <div id="submit-icon">➢</div>
          </div> */}

          <p className="gemini-info">
            Pursuit Software Pvt Ltd, Copyright © 2024
          </p>
        </div>
      </section>
    </div>
  );
};

export default GeminiOpenAISimple;
