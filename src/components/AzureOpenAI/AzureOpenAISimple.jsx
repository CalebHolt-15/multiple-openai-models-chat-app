import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./azureOpenAISimpleStyles.css";
import FeedbackModal from "../Modal/FeedbackModal/FeedbackModal.jsx";
import { useUserProfile } from "../../context/UserProfileContext.jsx";
import { FaRegUserCircle } from "react-icons/fa";
import { useSnackbar } from 'notistack';

import { v4 as uuidv4 } from "uuid";
// import { v5 as uuidv5 } from 'uuid';

// import "../../App.css";

const AzureOpenAISimple = ({ selectedAIModel }) => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  // console.log("history-Data/chatDataAcToModel", chatDataAcToModel);

  const [chatDataAcToModel, setChatDataAcToModel] = useState("");

  const [responseContent, setResponseContent] = useState("");
  // const [responseContent, setResponseContent] = useState(
  //   chatDataAcToModel && chatDataAcToModel
  // );
  const [userInput, setUserInput] = useState("");
  const [AzureOpenAI_Key, setAzureOpenAI_Key] = useState(
    ""
  ); 
  const [resourceName, setResourceName] = useState("aoai-hackathon-warlocks-a"); //"aoai-hackathon-warlocks-a"
  const [deploymentName, setDeploymentName] = useState("hackathon"); //"hackathon"

  const [prevChats, setPrevChats] = useState([]);
  const feedRef = useRef(null);
  const [isDisliked, setIsDisliked] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [gptResponseData, setGptResponseData] = useState(null);

  // const [choosenAIModelName, setChoosenAIModelName] = useState(selectedAIModel.aiModelName);

  const generateUniqueUUID = (selectedAIModel) => {
    return uuidv4();
  };

  const [currentTitle, setCurrentTitle] = useState(null);
  const [currentTitleId, setCurrentTitleId] = useState(generateUniqueUUID());

  const [clickedTitleName, setClickedTitleName] = useState(null);
  const [clickedTitleId, setClickedTitleId] = useState(null);

  //context
  const { userProfile, latestAddedAIModelId, currentAI, clearChat } =
    useUserProfile();

  console.log("🔥selectedAIModel:", selectedAIModel);
  console.log("🔥latestAddedAIModelId:", latestAddedAIModelId);
  console.log("🔥currentAI:", currentAI);

  const generateUniqueId = () => {
    const timestamp = new Date().getTime(); // Get current timestamp
    const random = Math.floor(Math.random() * 10000); // Generate random number
    return timestamp + "-" + random; // Concatenate timestamp and random number
  };

  //   useEffect(() => {
  //     setCurrentTitleId(generateUniqueUUID(selectedAIModel));
  // }, [selectedAIModel]);

  const handleLike = (id) => {
    console.log("Liked response with id:", id);
    setIsDisliked(false);
  };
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

  const handleClickPrevChat = (uniqueTitle) => {
    console.log("uniqueTitle:", uniqueTitle);
    setCurrentTitle(uniqueTitle);
    setResponseContent(null);
    setUserInput("");
  };

  const handleClickPrevChat2 = (titleName, titleId) => {
    // console.log("clicked-Title:", titleName);
    // console.log("clicked-titleId:", titleId);
    // setResponseContent(null);
    setCurrentTitle(titleName);
    setUserInput("");
    setClickedTitleId(titleId);
    setClickedTitleName(titleName);
  };

  const makeRequest = async () => {
    const requestData = {
      messages: [{ role: "system", content: userInput }],
      max_tokens: 800,
      temperature: 0.7,
      frequency_penalty: 0,
      presence_penalty: 0,
      top_p: 0.95,
      stop: null,
    };

    const apiUrl = `${import.meta.env.VITE_REACT_APP_BASE_URL}/azure-openai`;

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": currentAI ? currentAI.apiKey : selectedAIModel.apiKey,
        // "api-key": AzureOpenAI_Key, //shud com from selected ai model id
      },
      data: {
        requestData,
        resourceName: currentAI
          ? currentAI.resourceName
          : selectedAIModel.resourceName,
        deploymentName: currentAI
          ? currentAI.deploymentName
          : selectedAIModel.deploymentName,
        // resourceName1: resourceName,
        // deploymentName1: deploymentName,
      },
      // withCredentials: true, //causes cors block
      url: apiUrl,
    };

    try {
      const response = await axios(options);
      console.log("//response", response);

      // setResponseContent({ ...response.data, id: newId });
      setUserInput("");

      SaveChats(response.data);
      // setUserInput("");

      // setLastId(newId);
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
      url: "http://localhost:4500/saveChats",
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

      setResponseContent({ ...response.data});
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
        url: `http://localhost:4500/saveChats?aiModelName=${currentAI.aiModelName}&userId=${userProfile.userId}`,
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
  }, [currentAI, selectedAIModel]);

  // useEffect(() => {
  //   if (!currentTitle && userInput && responseContent) {
  //     setCurrentTitle(userInput);
  //     // setCurrentTitleId(generateUniqueUUID());
  //   }
  //   if (currentTitle && userInput && responseContent) {
  //     // if chat is already there, then we push it to prev chats
  //     setPrevChats((previousChats) => [
  //       ...previousChats,
  //       {
  //         //user content
  //         id: generateUniqueUUID(),
  //         title: currentTitle,
  //         role: "user",
  //         content: userInput,
  //       },
  //       {
  //         //AI content
  //         id: responseContent?.id,
  //         id2: generateUniqueUUID(),
  //         title: currentTitle,
  //         role: responseContent?.role,
  //         userQuestion: responseContent?.userQuestion,
  //         content: responseContent?.content,
  //         // id: responseContent?.id,
  //         // id2: generateUniqueUUID(),
  //         // title: currentTitle,
  //         // content: responseContent?.choices[0].message.content,
  //         // role: responseContent?.choices[0].message.role,
  //         // userQuestion: userInput,
  //         // content: chatDataAcToModel[0].content,
  //       },
  //     ]);
  //   }

  //   // SaveChats();
  // }, [responseContent, currentTitle]);

  // console.log("responseContent", responseContent);

  // const currentChat = clearChat ? [] : prevChats.filter(
  //   (currChats) => currChats.title === currentTitle
  // );

  // const currentChat = prevChats.filter(
  //   (currChats) => currChats.title === currentTitle
  // );

  //   useEffect(() => {
  //     if (currentChat && currentChat.length > 0) {
  //         // Filter out duplicate chat entries based on chatId
  //         const uniqueChats = currentChat.filter((chat, index, self) =>
  //             index === self.findIndex((c) => c.chatId === chat.chatId)
  //         );

  //         // Only save the unique chats
  //         SaveChats(uniqueChats);
  //     }
  // }, [currentChat]);

  //
  // let mergedData = [];

  // // Check if chatDataAcToModel is an array and not empty
  // if (Array.isArray(chatDataAcToModel) && chatDataAcToModel.length > 0) {
  //   mergedData = [...chatDataAcToModel];
  // }

  // // Push the responseContent as a separate object into the merged array
  // if (responseContent) {
  //   mergedData.push(responseContent);
  // }

  // // Sort the merged array based on a specific property (e.g., 'timestamp' or 'id')
  // // You can change 'timestamp' to the property you want to sort by
  // mergedData.sort((a, b) => {
  //   // Compare the property (e.g., timestamp, id) to sort in ascending order
  //   if (a.timestamp < b.timestamp) {
  //     return -1;
  //   } else if (a.timestamp > b.timestamp) {
  //     return 1;
  //   } else {
  //     return 0;
  //   }
  // });

  // Now mergedData contains the combined data from chatDataAcToModel and responseContent
  // with the latest data from responseContent as a separate object

  // You can store the mergedData in a new variable or state
  // const newChatData = mergedData;

  // const groupedData = {};

  // newChatData?.forEach((item) => {
  //   const { titleId } = item.title;

  //   if (!groupedData[titleId]) {
  //     groupedData[titleId] = [item];
  //   } else {
  //     groupedData[titleId].push(item);
  //   }
  // });

  const filteredData =
    chatDataAcToModel &&
    chatDataAcToModel.filter((item) => item.title.titleId === clickedTitleId);

  // const uniqueTitles = Array.from(new Set(prevChats.map((prev) => prev.title)));
  // const uniqueTitles = Array.from(new Set(newChatData?.map((prev) => ({
  //   titleId: prev.title.titleId,
  //   titleName: prev.title.title
  // }))));

  const uniqueTitlesMap = {};
  chatDataAcToModel &&
    chatDataAcToModel.forEach((prev) => {
      if (!uniqueTitlesMap[prev.title.title]) {
        uniqueTitlesMap[prev.title.title] = prev.title.titleId;
      }
    });

  console.log("❤️❤️uniqueTitlesMap", uniqueTitlesMap);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [filteredData]);

  // Now groupedData will contain objects with titleId as keys, and arrays of items with the same titleId as values

  // console.log("az-openai/selectedAIModel",selectedAIModel.selectedAIModel)
  // console.log("latestAddedAIModelId",latestAddedAIModelId)
  // console.log("currentAI:", currentAI);
  // console.log("prevChats:all", prevChats);
  // console.log("currentChat:current", currentChat);
  // console.log("currentTitle", currentTitle);
  // console.log("//////selectedAIModel", selectedAIModel.aiModelName);
  // console.log("//responseContent:", responseContent);
  // console.log("///mergedData", mergedData);
  // console.log("////newChatData", newChatData);
  console.log("//////chatDataAcToModel", chatDataAcToModel);
  console.log("////filteredData", filteredData);
  console.log("////currentTitleId", currentTitleId);
  console.log("/////clickedTitleName", clickedTitleName);
  console.log("/////clickedTitleId", clickedTitleId);

  function truncateText(text, maxLength) {
    return text.length > maxLength ? text.slice(0, maxLength).trim() + '...' : text;
  }

  return (
    <div className="azureai-page-container">
      {/************  modal *********************/}

      {openModal && (
        <FeedbackModal
          setOpenModal={setOpenModal}
          openModal={openModal}
          gptResponseData={gptResponseData}
        />
      )}

      {/************  side-bar *********************/}

      <section className="azureai-side-bar">
        <button className="azureai-button" onClick={createNewChat}>
          + New chat
        </button>
        <ul className="azureai-history">
          <>
            {Object.keys(uniqueTitlesMap).reverse().map((titleName, index) => (
              <li
                key={index}
                onClick={() =>
                  handleClickPrevChat2(titleName, uniqueTitlesMap[titleName])
                }
              >
                {truncateText(titleName, 30)}
              </li>
            ))}
           
          </>
        </ul>
        <nav className="azureai-nav">
        <div className="azureai-sidebar-icon-container">
            <div className="ai-icon">
              <img
                src="../../../src/assets/azure-openai-connector.png"
                alt="Assistant"
              />
            </div>
          <p>{currentAI ? currentAI.aiModelName : "Azure AI"}</p>
          </div>

        </nav>
      </section>

      <section className="azureai-main">

      {/************  main area *********************/}
        <ul className="azureai-feed" key="fake-key1" ref={feedRef}>
          {filteredData &&
            filteredData?.map((chat, index) => (
              <>
                <li  key={chat.id} className="user-question">
                  <div className="azureai-role">
                    <div className="ai-icon">
                      <img src="../../../src/assets/user3.png" alt="User" />
                    </div>
                  </div>

                  <div className="like-dislike-wrap">
                    <p className="azureai-content">{chat.userQuestion}</p>
                  </div>

                </li>

                <li className="ai-response" key={index}>
                  <div className="azureai-role1">
                    {chat.role === "assistant" ? (
                      <div className="ai-icon1">
                        <img
                          src="../../../src/assets/azure-openai-connector.png"
                          alt="Assistant"
                        />
                      </div>
                    ) : (
                      chat.role
                    )}
                  </div>

                  <div className="like-dislike-wrap">
                    <p className="azureai-content">{chat.content}</p>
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

        {/************  bottom area *********************/}
        <div className="azureai-bottom-section">
          {/* {AzureOpenAI_Key && ( */}
          <div className="azureai-input-constainer">
            <textarea
              className="azureai-input-area"
              type="text"
              id="userInput"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Enter your message"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault(); // Prevent default behavior of Enter key (submitting form)
                  makeRequest(); // Call makeRequest function
                }
              }}
            />
            <div id="submit-icon" onClick={makeRequest}>
              ➢
            </div>
          </div>
          {/* //  )} */}

          <p className="azureai-info">Pursuit Software Pvt Ltd, Copyright © 2024</p>
        </div>
      </section>
    </div>
  );
};

export default AzureOpenAISimple;
