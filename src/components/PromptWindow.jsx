import { useState, useEffect } from "react";
import PropTypes from "prop-types";

const botPrompts = {
  "BWP Assistant": [
    "How do I sign in to the BWP iSeries system?",
    "What should I do if I don’t know my location number?",
    "How do I select my printer during login?",
    "How do I create a delivery number?",
    'What does the "FOB" flag mean when creating a delivery?',
    "How do I split deliveries between multiple customers?",
    "How do I enter a priced contract using the bid screen?",
    "What is the process for writing an offer contract?",
    "How do I mark a grain contract as signed?",
    "How do I reprint a priced contract?",
    "How do I settle open grain and issue a check?",
    "How do I defer payment when settling grain?",
    "How do I convert grain from open storage to a priced contract?",
    "How do I enter bin measurements?",
    "Where can I find the Daily Position Report?",
    "What is the process for uploading bin data to SharePoint?",
    "What does “grain bank” mean in this system?",
    "What are the differences between WCC400 and iSeries?",
    "Where do I find printer names or troubleshoot printer issues?",
  ],
};

const PromptWindow = ({ botName, onClose }) => {
  console.log(botName);
  const normalizedBotName = decodeURIComponent(botName).trim().toLowerCase();
  const matchedBotName = Object.keys(botPrompts).find(
    (key) => key.toLowerCase() === normalizedBotName,
  );
  console.log("botPrompts", botPrompts);
  console.log("normalizedBotName", normalizedBotName);
  console.log("matchedBotName", matchedBotName);
  const prompts = botPrompts[matchedBotName] || [
    "No prompts available for this bot.",
  ];

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const [maxHeight, setMaxHeight] = useState("50vh");

  useEffect(() => {
    const updateHeight = () => {
      setMaxHeight(`${window.innerHeight * 0.7}px`);
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  return (
    <div
      className="modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
      }}
    >
      <div
        className="modal-content bg-white p-4 rounded"
        style={{
          width: "600px",
          maxHeight: "80vh",
          overflowY: "auto",
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "transparent",
            border: "none",
            fontSize: "1.5rem",
            cursor: "pointer",
          }}
        >
          &times;
        </button>

        <h2 className="text-center mb-4">
          {matchedBotName || botName} Prompts
        </h2>
        <ul
          className="list-group"
          style={{ maxHeight, overflowY: "auto", padding: "10px" }}
        >
          {prompts.map((prompt, index) => (
            <li
              key={index}
              className="list-group-item d-flex justify-content-between align-items-center"
              style={{ border: "none" }}
            >
              {prompt}
              <button
                className="btn btn-primary btn-sm"
                onClick={() => copyToClipboard(prompt)}
              >
                Copy
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

PromptWindow.propTypes = {
  botName: PropTypes.string,
  onClose: PropTypes.func,
};

export default PromptWindow;
