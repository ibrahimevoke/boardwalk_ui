import PropTypes from "prop-types";
import { Button, Card, Form } from "react-bootstrap";
import "../styles/reactChat.css";
import mailImg from "../assets/icons/mailImg.svg";

const ChatInputSection = ({
  input,
  handleInputChange,
  handleKeyDown,
  handleSend,
  handleAbort,
  isSendDisabled,
  loading
}) => {
  return (
    <Card>
      <Card.Body>
        <Form className="chat-messenger">
          <Form.Group controlId="formPrompt" className="text-input-area">
            <Form.Control
              as="textarea"
              rows={1}
              value={input}
              placeholder="Type your message..."
              className="text-input-field"
              autoComplete="off"
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={loading}
              style={{ resize: "none", overflow: "hidden" }}
            />
            <Button
              onClick={loading ? handleAbort : handleSend}
              className={`send-btn ${loading ? "abort-btn" : ""}`}
              disabled={isSendDisabled && !loading}
              title={
                loading
                  ? "Click to stop response"
                  : isSendDisabled
                  ? "Please type a message and select a source"
                  : "Send message"
              }
            >
              {loading ? (
                <span className="abort-text">Stop</span>
              ) : (
                // Paper plane SVG icon
               <img src={mailImg} />
              )}
            </Button>
          </Form.Group>
        </Form>
      </Card.Body>
    </Card>
  );
};

ChatInputSection.propTypes = {
  input: PropTypes.string,
  handleInputChange: PropTypes.func,
  handleKeyDown: PropTypes.func,
  handleSend: PropTypes.func,
  handleAbort: PropTypes.func,
  isSendDisabled: PropTypes.bool,
  loading: PropTypes.bool
};

export default ChatInputSection;
