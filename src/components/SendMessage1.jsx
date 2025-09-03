import PropTypes from "prop-types";
// import mailImg from "../assets/icons/send-msg.svg";
import { Button, Card, Form } from "react-bootstrap";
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
                type="text"
                value={input}
                placeholder="Type your message..."
                className="text-input-field"
                autoComplete="off"
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />

            <Button
              onClick={loading ? handleAbort : handleSend}
              className={`send-btns ${loading ? 'abort-btns' : ''}`}
              disabled={isSendDisabled && !loading}
              title={
                loading 
                  ? "Click to stop response" 
                  : isSendDisabled 
                    ? "Please select at least one document source" 
                    : "Send message"
              }
            >
              {loading ? (
                <span className="abort-text">Stop</span>
              ) : (
                <img src={mailImg} alt="send chat" />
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
  handleSend: PropTypes.func,
  handleAbort: PropTypes.func,
  isSendDisabled: PropTypes.bool,
  loading: PropTypes.bool,
};

export default ChatInputSection;
