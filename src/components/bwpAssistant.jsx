import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import DOMPurify from "dompurify";
import ChatMessenger from "./ChatMessenger";
import ChatInputSection from "./SendMessage";
import "../styles/reactChat.css";
import newChat from "../assets/icons/new-chat.svg";
import { ISERIES_ASSISTANT, PLEASE_LOGIN_TO_CONTINUE } from "../constants/constants";
import { useAuth } from "../services/Config/UserContext";
import HistoryComponent from "./history";
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { useHistory } from "../services/Config/HistoryContext";
import UseWindowSize from "./UseWindowSize";
import { getApiUrl, API_CONFIG } from "../services/Config/ApiConfig";

const ReactWebChatContainer = () => {
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const { isTrue, isCollapsed } = useHistory();
 
  const [messages, setMessages] = useState([
    {
      actor: "ai",
      payload: "Hi! How can I help you?",
      timestamp: new Date(),
      references: {},
      sources: [],
    },
  ]);
  const options = { timeStyle: "short", hour12: true };
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState("");
  const [oldSession, setOldSession] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [error, setError] = useState(null);
  const [selectedSources, setSelectedSources] = useState(["All", "iSeries", "Agvance"]);
  const [initials, setInitials] = useState("");
  const [currentReferences, setCurrentReferences] = useState({});
  const { activeAccount } = useAuth();
  const size = UseWindowSize();

  // Configuration state
  const [config, setConfig] = useState({
    enableStreaming: false,
    enableReranking: false,
    enableDirectQA: false,
  });

  // System info state
  const [systemInfo, setSystemInfo] = useState(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "instant",
      block: "end",
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentResponse]);

  // Load system info on component mount
  useEffect(() => {
    loadSystemInfo();
  }, []);

  const loadSystemInfo = async () => {
    try {
      // For now, we'll set a default system info since BWP doesn't have an /api/info endpoint
      setSystemInfo({
        model: "Azure OpenAI GPT-4",
        embedding: "Azure OpenAI Text Embeddings",
        reranking_enabled: config.enableReranking,
        database_stats: {
          total_documents: "Unknown",
          collection_name: "BWP Documents",
        }
      });
    } catch (error) {
      console.error('Failed to load system info:', error);
      setSystemInfo({
        model: "Unknown",
        embedding: "Unknown",
        reranking_enabled: false,
        database_stats: { error: "Unable to load system information" }
      });
    }
  };

  const regenerateChat = useCallback(() => {
    const fullName = activeAccount?.name || "";
    let initials = "";

    const firstChar = fullName.trim().charAt(0).toUpperCase();
    const commaIndex = fullName.indexOf(',');

    if (commaIndex !== -1 && commaIndex + 1 < fullName.length) {
      const afterCommaChar = fullName
        .substring(commaIndex + 1)
        .trim()
        .charAt(0)
        .toUpperCase();
      initials = `${firstChar}${afterCommaChar}`;
    } else {
      const nameParts = fullName.trim().split(/\s+/);
      const firstInitial = nameParts[0]?.charAt(0).toUpperCase() || "";
      const lastInitial =
        nameParts.length > 1
          ? nameParts[nameParts.length - 1].charAt(0).toUpperCase()
          : firstInitial;
      initials = `${firstInitial}${lastInitial}`;
    }

    setInitials(initials);

    const firstName = fullName?.split(",")[1]?.trim()?.split(" ")[0] || fullName?.split(" ")[0] || "User";

    setInput("");
    setSessionId("");
    setCurrentResponse("");
    setOldSession(false)
    setError(null);
    setMessages([
      {
        actor: "ai",
        payload: `Hi ${firstName}! How can I help you?`,
        timestamp: new Date(),
        references: {},
        sources: [],
      },
    ]);
  }, [activeAccount]);

  const getIndexes = useCallback(() => {
    const indexes = [];
    if (selectedSources.includes("iSeries")) indexes.push("iseries");
    if (selectedSources.includes("Agvance")) indexes.push("agvance");
    return indexes;
  },[]);

  const handleAbort = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setLoading(false);
      setCurrentResponse("");
      setError(null);
    }
  };

const handleSend = useCallback(async () => {
  if (!input.trim() || loading) return;

  const indexes = getIndexes();
  if (indexes.length === 0) {
    alert("Please select at least one source.");
    return;
  }

  const userMessage = {
    actor: "human",
    payload: input,
    timestamp: new Date(),
    references: {},
    sources: [],
  };

  setMessages((prev) => [...prev, userMessage]);
  setInput("");
  setLoading(true);
  setCurrentResponse("");
  setError(null);
  setCurrentReferences({});

  abortControllerRef.current = new AbortController();

  try {
    if (config.enableStreaming) {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.STREAM_QUERY), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: input,
          user_email: activeAccount?.username || "",
          session_id: sessionId,
          enable_history: config.enableDirectQA ? 0 : 1,
          enable_reranking: config.enableReranking
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      let sourcesList = [];
      let completeResponse = '';
      let streamingComplete = false;
      let newSessionId = sessionId;
      let references = {};

      while (!streamingComplete) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = new TextDecoder().decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[END]') {
              streamingComplete = true;
              break;
            }

            try {
              const parsed = JSON.parse(data);

              if (parsed.status) {
                // status updates ignored
              } else if (parsed.final_response) {
                completeResponse = parsed.final_response;
              } else if (parsed.sources) {
                sourcesList = parsed.sources;
                references = { ...references, sources: parsed.sources };
                setCurrentReferences({ ...references, sources: parsed.sources });
              } else if (parsed.error) {
                setError(parsed.error);
                console.error('Streaming error:', parsed.error);
              } else if (parsed.answer) {
                setCurrentResponse(prev => prev + parsed.answer);
              } else if (parsed.references) {
                references = { ...references, ...parsed.references };
                setCurrentReferences({ ...references, ...parsed.references });
              } else if (parsed.session_id) {
                newSessionId = parsed.session_id;
              } else if (parsed.message_id) {
                references = { ...references, message_id: parsed.message_id };
                setCurrentReferences({ ...references, message_id: parsed.message_id });
              }
            } catch (e) {
              if (data.trim()) {
                setCurrentResponse(prev => {
                  if (!prev && data.startsWith(' ')) {
                    return data.trimStart();
                  }
                  return prev + data;
                });
              }
            }
          }
        }
        if (streamingComplete) break;
      }

      if (newSessionId && newSessionId !== sessionId) {
        setSessionId(newSessionId);
      }

      await new Promise(resolve => setTimeout(resolve, 100));

      const messageContent = completeResponse || currentResponse || 'No response received';

      let payload = typeof messageContent === "string" ? messageContent : messageContent.output;
      if (payload?.startsWith("data:image/html;base64,")) {
        try {
          const base64 = payload.split(",")[1];
          payload = atob(base64.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, ""));
        } catch {
          payload = "<p>Error decoding content</p>";
        }
      }

      // Build "Sources" section in markdown
      // let sourcesMarkdown = "";
      // if (sourcesList.length > 0) {
      //   sourcesMarkdown = `\n\n**Sources:**\n${sourcesList.map((src, idx) =>
      //     `${idx + 1}. [${src.title || src.name || 'Untitled'}](${src.url || '#'})`
      //   ).join('\n')}`;
      // }

      const assistantMessage = {
        actor: "ai",
        payload: DOMPurify.sanitize(payload) || "No response received",
        timestamp: new Date(),
        references: references || {},
        sources: sourcesList || [],
        message_id: currentReferences?.message_id || references?.message_id || null,
      };

      setMessages((prev) => [...prev, assistantMessage]);

    } else {
      const response = await axios.post(getApiUrl(API_CONFIG.ENDPOINTS.QUERY), {
        prompt: input,
        user_email: activeAccount?.username || "",
        session_id: sessionId,
        enable_history: config.enableDirectQA ? 0 : 1,
        enable_reranking: config.enableReranking
      });

      const { response: reply, references, sources, session_id: newSessionId, chat_history: history } = response.data;
      if (newSessionId) setSessionId(newSessionId);
      if (history) setChatHistory(history)

      let payload = typeof reply === "string" ? reply : reply.output;
      if (payload?.startsWith("data:image/html;base64,")) {
        try {
          const base64 = payload.split(",")[1];
          payload = atob(base64.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, ""));
        } catch {
          payload = "<p>Error decoding content</p>";
        }
      }

      // Build "Sources" section in markdown
      // let sourcesMarkdown = "";
      // if (sources && sources.length > 0) {
      //   sourcesMarkdown = `\n\n**Sources:**\n${sources.map((src, idx) =>
      //     `${idx + 1}. [${src.title || src.name || 'Untitled'}](${src.url || '#'})`
      //   ).join('\n')}`;
      // }

      setMessages((prev) => [
        ...prev,
        {
          actor: "ai",
          payload: DOMPurify.sanitize(payload) || "No response received",
          timestamp: new Date(),
          references: references || {},
          sources: sources || [],
          message_id: response.data.message_id || null,
        },
      ]);
    }

  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error("Query error:", error);
      setError(error.message || 'An error occurred while processing your request');
      setMessages((prev) => [
        ...prev,
        {
          actor: "ai",
          payload: "An error occurred while fetching the response.",
          timestamp: new Date(),
          references: {},
          sources: [],
        },
      ]);
    }
  } finally {
    setLoading(false);
    setCurrentResponse("");
    abortControllerRef.current = null;
  }
}, [input, sessionId, activeAccount, loading, config, getIndexes, currentResponse]);

  // const handleInputChange = (e) => {
  //   if (e.key === "Enter" && !e.shiftKey) {
  //     e.preventDefault();
  //     handleSend();
  //   } else {
  //     setInput(e.target.value);
  //   }
  // };
const handleInputChange = (e) => {
  setInput(e.target.value);
};

const handleKeyDown = (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
};


  const handleConfigChange = (newConfig) => {
    setConfig(newConfig);
    // Update system info with new reranking setting
    if (systemInfo) {
      setSystemInfo(prev => ({
        ...prev,
        reranking_enabled: newConfig.enableReranking
      }));
    }
  };

  useEffect(() => {
    regenerateChat();
  }, []);

    const handleChatSessions = (chat) => {
      setMessages([])
      setTimeout(() => {
        setSessionId(chat.session_id)
        setOldSession(true)
        setChatHistory(chat.chat_history)
        chat.chat_history.map((msg) => {
          return setMessages((prevMessages) => [
            ...prevMessages,
            {
              actor: msg.role,
              payload: msg.content,
              timestamp: new Date(msg.timestamp),
              references: msg.references,
              sources: msg.sources,
              message_id: msg.message_id || null,
            },
          ])
        })
      }, 0)
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "instant" });
  }, [messages]);

   const responseFeedback = useCallback(
    async (like, dislike, i) => {
      const feedbackData = {
        like,
        dislike,
        session_id: sessionId,
        message_id: messages[i]?.message_id || null,
      }
      try {
        const response = await axios({
          method: 'post',
          data: feedbackData,
          headers: {
            'Content-Type': 'application/json',
          },
          url: getApiUrl(API_CONFIG.ENDPOINTS.FEEDBACK),
        })
        if (response && response.data) {
          console.log('Feedback submitted successfully')
        }
      } catch (error) {
        console.error('Error occurred while submitting feedback:', error)
      }
    },
    [sessionId, messages]
  )

  return (
    <div className="chat-wrapper-window">
      <AuthenticatedTemplate>
        <div className="chat-layout">
          <HistoryComponent
            bot={ISERIES_ASSISTANT}
            sessionId={sessionId}
            onSend={handleChatSessions}
            email={activeAccount?.username}
            startNewChat={regenerateChat}
            selectedSources={selectedSources}
            setSelectedSources={setSelectedSources}
            config={config}
            onConfigChange={handleConfigChange}
            systemInfo={systemInfo}
          />
          <div className="chat-panel">
            <div className="chat-detail-section">
              <div className={`chat-input-section ${isCollapsed || !isTrue ? "collapsed" : ""}`}>
                {size.width <= 850 && (
                  <div className="new-chat-wrapper">
                    <img
                      className="new-chat-icon"
                      height="20"
                      width="20"
                      src={newChat}
                      alt="new Chat"
                      onClick={regenerateChat}
                    />
                  </div>
                )}

                <div className="chat-response-frame">
                  <ChatMessenger
                    messagesEndRef={messagesEndRef}
                    messages={messages}
                    initials={initials}
                    bot={ISERIES_ASSISTANT}
                    user={activeAccount?.name}
                    loading={loading}
                    currentResponse={currentResponse}
                    currentReferences={currentReferences}
                    options={options}
                    responseFeedback={responseFeedback}
                  />
                </div>
                <div className="chat-input-frame">
                  <ChatInputSection
                      input={input}
                      handleInputChange={handleInputChange}
                      handleKeyDown={handleKeyDown}
                      handleSend={handleSend}
                      handleAbort={handleAbort}
                      isSendDisabled={getIndexes().length === 0 || input.trim() === ""}
                      loading={loading}
                    />


                </div>
              </div>
            </div>
          </div>
        </div>
      </AuthenticatedTemplate>
      <UnauthenticatedTemplate>
        <p className="m-3">{PLEASE_LOGIN_TO_CONTINUE}</p>
      </UnauthenticatedTemplate>
    </div>
  );
};

export default ReactWebChatContainer;