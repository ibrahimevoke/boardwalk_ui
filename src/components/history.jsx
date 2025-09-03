// HistoryComponent.jsx
import { useCallback, useEffect, useState } from "react";
import "../styles/history.css";
import axios from "axios";
import PropTypes from "prop-types";
import deleteIcon from "../assets/icons/delete-session.svg";
import collapseIcon from "../assets/icons/collapsible.svg";
import newChatIcon from "../assets/icons/edit.svg";
import hamburger from "../assets/icons/hamburger.svg";
import Loader from "./loader";
import { useHistory } from "../services/Config/HistoryContext";
import ConfigurationPanel from "./ConfigurationPanel";
import { getBotUrl, API_CONFIG } from "../services/Config/ApiConfig";

const HistoryComponent = ({
  bot,
  onSend,
  sessionId,
  email,
  startNewChat,
  config,
  onConfigChange,
  systemInfo,
}) => {
  const [chatHistory, setChatHistory] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [mobileVisible, setMobileVisible] = useState(false);
  const { setIsTrue, isCollapsed, setIsCollapsed } = useHistory();
  const [configPanelOpen, setConfigPanelOpen] = useState(false);

  
  const getAllChatSessions = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(
        getBotUrl(API_CONFIG.ENDPOINTS.GET_ALL_SESSIONS) + `?user_email=${email}`
      );
      setIsLoading(false);
      const history = response.data;
      if (history && history.length > 0) {
        setIsTrue(true);
        const groupedChat = groupByDate(history);
        setChatHistory(groupedChat);
      } else {
        setIsTrue(false);
        setChatHistory({});
      }
    } catch (error) {
      setIsLoading(false);
      setIsTrue(false);
      setChatHistory({});
      console.error("Error fetching sessions:", error);
    }
  }, [setIsTrue, email]);

  useEffect(() => {
    getAllChatSessions();
  }, [bot, getAllChatSessions, sessionId]);

  const groupByDate = (chats) =>
    chats?.reduce((acc, chat) => {
      const date = new Date(chat.last_accessed_at).toDateString();
      if (!acc[date]) acc[date] = [];
      acc[date].push(chat);
      return acc;
    }, {});

  const getChatSession = useCallback(
    async (sessionId) => {
      try {
        const response = await axios.get(
          getBotUrl(API_CONFIG.ENDPOINTS.GET_SESSION) +
            `?session_id=${sessionId}&user_email=${email}`
        );
        if (response && response.data) {
          onSend(response.data);
        }
      } catch (error) {
        console.error("Error fetching chat session:", error);
      }
    },
    [onSend, email]
  );

  const deleteSession = async (sessionId) => {
    try {
      const response = await axios.delete(
        getBotUrl(API_CONFIG.ENDPOINTS.DELETE_SESSION) + `?session_id=${sessionId}`
      );
      if (response && response.data) {
        getAllChatSessions();
      }
    } catch (error) {
      console.error("Error deleting session:", error);
    }
  };

  return ( 
        <>
          <div className="mobile-hamburger">
            <img
              src={hamburger}
              alt="Menu"
              onClick={() => setMobileVisible(!mobileVisible)}
            />
          </div>

          <div
            className={`history-wrapper ${isCollapsed ? "collapsed" : ""} ${
              mobileVisible ? "mobile-visible" : ""
            }`}
          >
            <div
              className="mobile-close-button"
              onClick={() => setMobileVisible(false)}
            >
              &times;
            </div>

            {!isCollapsed ? (
              <div className="side-logo-icons">
                <div className="new-chat" onClick={startNewChat}>
                  <img src={newChatIcon} alt="New Chat" />
                  <span className="new-chat-text">New Chat</span>
                </div>
                <div
                  className="collapsible-icon"
                  onClick={() => setIsCollapsed(true)}
                >
                  <img
                    src={collapseIcon}
                    alt="Collapse Sidebar"
                    className="toggle-history"
                  />
                </div>
              </div>
            ) : (
              <div className="collapsible-icon collapsed-only">
  <div className="tooltip-container" onClick={() => setIsCollapsed(false)}>
    <img src={collapseIcon} alt="Expand Sidebar" />
    <span className="tooltip-text">Expand Sidebar</span>
  </div>
</div>

            )}

            {/* Configuration Panel in Sidebar */}
            {!isCollapsed && (
              <div className="sidebar-config-panel">
                <ConfigurationPanel
                  config={config}
                  onConfigChange={onConfigChange}
                  isOpen={configPanelOpen}
                  onToggle={() => setConfigPanelOpen(!configPanelOpen)}
                  systemInfo={systemInfo}
                />
              </div>
            )}

            <div className="history-section show-side-scroll">

              {!isCollapsed && (
                <>
                <div className="text-history">Chats</div>
                  {isLoading && <Loader />}
                  {!isLoading &&
                    Object.keys(chatHistory).map((date) => (
                      <div key={date} className="date-group">
                        {chatHistory[date].map((message, index) => (
                          
                          <div
                            key={index}
                            className="query-text"
                            onMouseEnter={() =>
                              setHoveredIndex(message.session_id)
                            }
                            onMouseLeave={() => setHoveredIndex(null)}
                          >
                            <div
                              className="query-title"
                              onClick={() =>
                                getChatSession(message.session_id)
                              }
                            >
                              {message.thread_title}
                            </div>
                            {hoveredIndex === message.session_id && (
                              <img
                                className="chat-icon"
                                src={deleteIcon}
                                alt="delete"
                                onClick={() =>
                                  deleteSession(message.session_id)
                                }
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                </>
              )}
            </div>
          </div>
        </>
  );
};

HistoryComponent.propTypes = {
  bot: PropTypes.string,
  onSend: PropTypes.func,
  sessionId: PropTypes.string,
  email: PropTypes.string,
  startNewChat: PropTypes.func,
  config: PropTypes.object,
  onConfigChange: PropTypes.func,
  systemInfo: PropTypes.object,
};

export default HistoryComponent;
