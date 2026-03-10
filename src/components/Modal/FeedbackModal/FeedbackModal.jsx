import React, { useState } from "react";
import "./FeedbackModal.css";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import { useSnackbar } from 'notistack';

function FeedbackModal({ setOpenModal, gptResponseData }) {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [feedbackData, setFeedbackData] = useState("");

  function generateUniqueUUID() {
    return uuidv4();
  }

  const handleSubmitFeedback = async () => {
    console.log("Modal.gptResponseData", gptResponseData);
    // Assuming feedbackData is an object containing the data to be posted
    const data = {
      id: gptResponseData?.id,
      userId: gptResponseData?.userId,
      email: gptResponseData?.email,
      aiModelName: gptResponseData?.aiModelName,
      aimodelId: gptResponseData?.aimodelId,
      userQuestion: gptResponseData?.userQuestion,
      gptResponseData: gptResponseData?.content,
      userFeedback: feedbackData,
    };

    let url;
    if (gptResponseData?.aiModelName.startsWith("openai")) {
      url = "http://localhost:4500/openaiFeedbacks";
    } else if (gptResponseData?.aiModelName.startsWith("gemini")) {
      url = "http://localhost:4500/geminiFeedbacks";
    } else if (gptResponseData?.aiModelName.startsWith("azure-openai")) {
      url = "http://localhost:4500/azureOpenaiFeedbacks";
    }

    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      url: url,
      data: data,
    };

    try {
      const response = await axios(options);
      console.log("response", response.data);
      setOpenModal(false);
      enqueueSnackbar("Feedback submitted successfully", { variant: "success", autoHideDuration: 3000 });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      enqueueSnackbar("Feedback already exist", { variant: "error", autoHideDuration: 3000});
    }
  };

  return (
    <div className="modalBackground">
      <div className="modalContainer">
        <div className="titleCloseBtn">
          <h4>Please provide Feedback</h4>
          <button
            className=""
            onClick={() => {
              setOpenModal(false);
            }}
          >
            X
          </button>
        </div>

        <div className="body">
          <textarea
            placeholder="Please add details here"
            value={feedbackData}
            onChange={(e) => setFeedbackData(e.target.value)}
          />
        </div>

        <div className="footer">
          <button
            onClick={handleSubmitFeedback}
            disabled={!feedbackData}
            className={!feedbackData ? "disabled-button" : ""}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

export default FeedbackModal;
