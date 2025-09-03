import { useEffect, useState, useRef } from "react";
import DOMPurify from "dompurify";
import PropTypes from "prop-types";
import Markdown from "markdown-to-jsx";
import { Card } from "react-bootstrap";
import printIcon from "../assets/icons/print_icon.svg";
import copyIcon from "../assets/icons/copy_icon.svg";
import likeIcon from "../assets/icons/like_icon.svg";
import dislikeIcon from "../assets/icons/dislike_icon.svg";
import likeActiveIcon from "../assets/icons/like_active.svg";
import dislikeActiveIcon from "../assets/icons/dislike_active.svg";
import { BWP_ISERIES_ASSISTANT } from "../constants/constants";
import LoadingDots from "./LoadingDots";
import CustomMarkdown from "./CustomMarkdown";

const ChatMessenger = ({
  messages,
  initials,
  bot,
  user,
  options,
  loading,
  currentResponse,
  currentReferences,
  responseFeedback,
}) => {
  const [assistant, setAssistant] = useState("");
  const [feedbackStates, setFeedbackStates] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const assistantName = BWP_ISERIES_ASSISTANT;
    setAssistant(assistantName);
  }, []);

  useEffect(() => {
    // Extend feedback state array to match messages
    setFeedbackStates((prevStates) => {
      const newStates = [...prevStates];
      while (newStates.length < messages.length) {
        newStates.push({ isLikeActive: false, isDislikeActive: false });
      }
      return newStates;
    });
  }, [messages]);

  useEffect(() => {
    setFeedbackStates([]);
  }, [bot]);

  // ✅ Scroll to bottom only on AI response or loading
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.actor === "ai" || loading || currentResponse) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [messages, loading, currentResponse]);

  const likeResponse = (like, index) => {
    setFeedbackStates((prevStates) =>
      prevStates.map((state, i) =>
        i === index ? { isLikeActive: like, isDislikeActive: false } : state,
      ),
    );
    responseFeedback(like, false, index);
  };

  const dislikeResponse = (dislike, index) => {
    setFeedbackStates((prevStates) =>
      prevStates.map((state, i) =>
        i === index ? { isLikeActive: false, isDislikeActive: dislike } : state,
      ),
    );
    responseFeedback(false, dislike, index);
  };

  // Function to clean streaming text for better markdown rendering
  const cleanStreamingText = (text) => {
    if (!text) return "";
    
    // Ensure proper line breaks for markdown formatting
    let cleaned = text
      .replace(/\*\*/g, '**') // Ensure bold formatting
      .replace(/\n\s*\n/g, '\n\n') // Ensure proper paragraph breaks
      .replace(/([.!?])\s*([A-Z])/g, '$1\n\n$2') // Add line breaks after sentences
      .replace(/(\d+\.\s*)/g, '\n$1') // Ensure numbered lists have line breaks
      .replace(/(\*\s*)/g, '\n$1'); // Ensure bullet points have line breaks

    return cleaned;
  };

  return (
    <Card className="h-100 chat-message-container">
      <Card.Body>
        <div className="scrollable-response show-scrollbar">
          <div className="scrollable-section">
            {messages?.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.actor}`}>
                {typeof msg.payload === "string" ? (
                  <Card.Text>
                    <div className="user-icons">
                      {msg.actor === "human" ? (
                        <div className="user-timestamp-section">
                          <div className="user-time">
                            {user}{" "}
                            {msg.timestamp?.toLocaleTimeString("en-US", options)}
                          </div>
                          <div className="user-section">
                            <div className="user-msg">
                              <Markdown>
                                {DOMPurify.sanitize(msg.payload)}
                              </Markdown>
                            </div>
                            <div className="user-badge-icon user-badge-avatar-icon">
                              {initials}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="ai-timestamp-section">
                          <div className="bot-time">
                            {assistant}{" "}
                            {msg.timestamp?.toLocaleTimeString("en-US", options)}
                          </div>
                          <div className="ai-section">
                            {/* <div className="ai-badge-icon ai-badge-avatar-icon"></div> */}
                            <div className="ai-msg">
                              <CustomMarkdown
                                text={msg.payload}
                                references={msg.references}
                                sources={msg.sources}
                              />
                            </div>
                          </div>
                          {index > 0 && (
                            <div className="chat-icons-wrapper">
                              <img
                                className="chat-icon"
                                src={printIcon}
                                alt="print"
                                onClick={window.print}
                              />
                              <img
                                className="chat-icon"
                                src={copyIcon}
                                alt="copy"
                                onClick={() =>
                                  navigator.clipboard.writeText(msg.payload)
                                }
                              />
                              {!feedbackStates[index]?.isLikeActive ? (
                                <img
                                  className="chat-icon"
                                  src={likeIcon}
                                  alt="like"
                                  onClick={() => likeResponse(true, index)}
                                />
                              ) : (
                                <img
                                  className="chat-icon"
                                  src={likeActiveIcon}
                                  alt="like"
                                  onClick={() => likeResponse(false, index)}
                                />
                              )}
                              {!feedbackStates[index]?.isDislikeActive ? (
                                <img
                                  className="chat-icon"
                                  src={dislikeIcon}
                                  alt="dislike"
                                  onClick={() => dislikeResponse(true, index)}
                                />
                              ) : (
                                <img
                                  className="chat-icon"
                                  src={dislikeActiveIcon}
                                  alt="dislike"
                                  onClick={() => dislikeResponse(false, index)}
                                />
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Card.Text>
                ) : (
                  <Markdown>{DOMPurify.sanitize(msg.payload)}</Markdown>
                )}
              </div>
            ))}
            
            {/* Current streaming response */}
            {loading && currentResponse && (
              <div className="chat-message ai">
                <Card.Text>
                  <div className="user-icons">
                    <div className="ai-timestamp-section">
                      <div className="bot-time">
                        {assistant}{" "}
                        {new Date().toLocaleTimeString("en-US", options)}
                      </div>
                      <div className="ai-section">
                        {/* <div className="ai-badge-icon ai-badge-avatar-icon"></div> */}
                        <div className="ai-msg">
                          <CustomMarkdown
                            text={cleanStreamingText(currentResponse)}
                            references={currentReferences || {}}
                          />
                          <div className="streaming-indicator">
                            <LoadingDots />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card.Text>
              </div>
            )}
            
            {loading && !currentResponse && (
              <div className="loader-section">
                <LoadingDots />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};

ChatMessenger.propTypes = {
  messages: PropTypes.array,
  initials: PropTypes.string,
  bot: PropTypes.string,
  user: PropTypes.string,
  options: PropTypes.object,
  loading: PropTypes.bool,
  currentResponse: PropTypes.string,
  currentReferences: PropTypes.object,
  responseFeedback: PropTypes.func,
};

export default ChatMessenger;
