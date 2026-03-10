import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
// import "../../App.css";
import "./openAISimpleStyles.css";
import { useUserProfile } from "../../context/UserProfileContext";
import { v4 as uuidv4 } from "uuid";
import FeedbackModal from "../Modal/FeedbackModal/FeedbackModal";
import { useSnackbar } from "notistack";

const OpenAISimple = ({selectedAIModel}) => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [responseContent, setResponseContent] = useState("");
  const [userInput, setUserInput] = useState("");
  const [openAI_API_Key, setOpenAI_API_Key] = useState("");

  const [prevChats, setPrevChats] = useState([]);
  const [currentTitle, setCurrentTitle] = useState(null);
  const feedRef = useRef(null);
  const [isDisliked, setIsDisliked] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [gptResponseData, setGptResponseData] = useState(null);


  const [chatDataAcToModel, setChatDataAcToModel] = useState("");

  const generateUniqueUUID = (selectedAIModel) => {
    return uuidv4();
  };
  const [currentTitleId, setCurrentTitleId] = useState(generateUniqueUUID());

  const [clickedTitleName, setClickedTitleName] = useState(null);
  const [clickedTitleId, setClickedTitleId] = useState(null);

  // context
  const {latestAddedAIModelId, currentAI, userProfile} = useUserProfile()
  // context

  const generateUniqueId = () => {
    const timestamp = new Date().getTime(); // Get current timestamp
    const random = Math.floor(Math.random() * 10000); // Generate random number
    return timestamp + "-" + random; // Concatenate timestamp and random number
  };
  
  console.log("🔥latestAddedAIModelId:", latestAddedAIModelId);
  console.log("🔥selectedAIModel:", selectedAIModel);
  console.log("🔥currentAI:", currentAI);

  const handleDislike = (data) => {
    console.log("Disliked response with id:", data.id);
    setIsDisliked(!isDisliked);
    setOpenModal(true);
    setGptResponseData(data);
  };

  const createNewChat = () => {
    setResponseContent(null);
    setUserInput("");
    setCurrentTitle(null);

    setCurrentTitleId(generateUniqueUUID());

    setClickedTitleId(null);
    setClickedTitleName(null);
  };

  const handleClickPrevChat =(titleName, titleId)=>{
    // setResponseContent(null);
    setCurrentTitle(titleName)
    setUserInput("");
    setClickedTitleId(titleId);
    setClickedTitleName(titleName);
  }

  const makeRequest = async () => {
    const requestData = {
      model: "gpt-3.5-turbo",//should come from user: {gpt-4-turbo}
      messages: [{ role: "user", content: userInput }],
      temperature: 0.7,
    };

    const apiUrl = `${import.meta.env.VITE_REACT_APP_BASE_URL}/openai-request`;

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${currentAI.apiKey}`,
      },
      data: { requestData },
      // withCredentials: true, //causes cors block
      url: apiUrl,
    };

    try {
      const response = await axios(options);
      console.log("response", response.data);

      setResponseContent(response.data);
      // setPrevChats(response.data.choices[0].message);
      setUserInput("");
      SaveChats(response.data);

    } catch (error) {
      console.error("Error:", error);
      enqueueSnackbar("Cannot make request", { variant: "error", autoHideDuration: 3000});
    }
  };

  const SaveChats = async (responseData) => {
    console.log("saveOpenAIChats");

    const titleId = generateUniqueUUID();

    const data1 = {
     id: generateUniqueId(),
      userId: userProfile.userId,
      email: userProfile.email,
      aiModelID: currentAI ? currentAI.aiModelID : selectedAIModel.aiModelID, //,
      aiModelName: currentAI
        ? currentAI.aiModelName
        : selectedAIModel.aiModelName,
      chatId: responseData && responseData?.id,
      title: {
        titleId: clickedTitleId ? clickedTitleId : currentTitleId,
        title: clickedTitleName ? clickedTitleName : userInput,
        // titleId: currentTitleId && currentTitleId : currentTitleId,
        // title: currentTitle ? currentTitle : userInput,
      },
      role: responseData?.choices[0]?.message?.role,
      userQuestion: userInput,
      content: responseData?.choices[0]?.message?.content,
      timestamp: new Date().toISOString(),
    };

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      url: "http://localhost:4500/saveOpenAIChats",
      data: data1,
      // data: currentChat,
      // withCredentials: true, //causes cors block
    };

    try {
      const response = await axios(options);
      console.log("//chats-response:", response.data);

      // const newId = generateUniqueId();
      setClickedTitleId(response.data.title.titleId);
      setClickedTitleName(response.data.title.title);

      setResponseContent({ ...response.data, id: newId });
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
        url: `http://localhost:4500/saveOpenAIChats?aiModelName=${currentAI.aiModelName}&userId=${userProfile.userId}`,
      };
      //   url: `http://localhost:4500/saveChats?aiModelName=${selectedAIModel.aiModelName}&userId=${userProfile.userId}`,
      // };

      try {
        const response = await axios(options);
        console.log("➡️response", response.data);

        setChatDataAcToModel(response.data);
        setUserInput("");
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
    setCurrentTitleId(generateUniqueUUID());
  }, [currentAI]);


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
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { // Check if Enter key is pressed without Shift key
      e.preventDefault(); // Prevent default behavior of Enter key (adding new line)
      makeRequest(); // Trigger the submission action
    }
  };
  
  useEffect(()=>{
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  },[filteredData])
  

  // console.log("openai/selectedAIModel",selectedAIModel.selectedAIModel)
  // console.log("currentAI", currentAI);
  console.log("//////chatDataAcToModel", chatDataAcToModel);
  console.log("////currentTitleId", currentTitleId);
  console.log("/////clickedTitleName", clickedTitleName);
  console.log("filteredData", filteredData);

  function truncateText(text, maxLength) {
    return text.length > maxLength ? text.slice(0, maxLength).trim() + '...' : text;
  }

  return (
    <div className="openai-page-container">
      {/************  modal *********************/}

      {openModal && (
        <FeedbackModal
          setOpenModal={setOpenModal}
          openModal={openModal}
          gptResponseData={gptResponseData}
        />
      )}

      {/************  side-bar *********************/}
      <section className="openai-side-bar">
        <button className="openai-button" onClick={createNewChat}>
          + New chat
        </button>
        <ul className="openai-history">
          <>
            {Object.keys(uniqueTitlesMap).reverse().map((titleName, index) => (
              <li
                key={index}
                onClick={() =>
                  handleClickPrevChat(titleName, uniqueTitlesMap[titleName])
                }
                
              >
                 {truncateText(titleName, 30)}
              </li>
            ))}
          </>
        </ul>
        <nav className="openai-nav">
        <div className="openai-sidebar-icon-container">
            <div className="ai-icon">
              <img
                src="../../../src/assets/chatgpt-icon.png"
                alt="Assistant"
              />
            </div>
          <p>{currentAI ? currentAI.aiModelName : "Open AI"}</p>
          </div>
        </nav>
      </section>

      <section className="openai-main">

      {/************  main area *********************/}
      <ul className="openai-feed" key={generateUniqueId()} ref={feedRef}>
          {filteredData &&
            filteredData?.map((chat, index) => (
              <>
                <li key={chat.id} className="user-question">
                  <div className="openai-role">
                    <div className="ai-icon">
                      <img src="../../../src/assets/user3.png" alt="User" />
                    </div>
                  </div>

                  <div className="like-dislike-wrap">
                    <p className="openai-content">{chat.userQuestion}</p>
                  </div>

                </li>

                <li className="ai-response" key={index}>
                  <div className="openai-role1">
                    {chat.role === "assistant" ? (
                      <div className="ai-icon1">
                        <img
                          src="../../../src/assets/chatgpt-icon.png"
                          alt="Assistant"
                        />
                      </div>
                    ) : (
                      chat.role
                    )}
                  </div>

                  <div className="like-dislike-wrap">
                    <p className="openai-content">{chat.content}</p>
                    {chat.role === "assistant" && (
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
         

        <div className="openai-bottom-section">

          

          {/* {openAI_API_Key && ( */}
            <div className="openai-input-constainer">
              <textarea
                className="openai-chat-area"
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

          {/* <div className="openai-input-constainer">
            <textarea className="openai-chat-area" />
            <div id="submit-icon">➢</div>
          </div> */}

          <p className="openai-info">Pursuit Software Pvt Ltd, Copyright © 2024</p>
        </div>
      </section>
    </div>
  );
}

export default OpenAISimple;
