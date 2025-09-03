import React, {  } from "react";
import PropTypes from "prop-types";
import { Card, Form, Button, Accordion, Badge } from "react-bootstrap";
import settings from '../assets/icons/setting.svg';
import { 
  Settings, 
  Zap, 
  Brain, 
  Database, 
  Info,
  ChevronDown,
  ChevronUp
} from "lucide-react";

const ConfigurationPanel = ({ 
  config, 
  onConfigChange, 
  isOpen, 
  onToggle
   
}) => {


  const handleConfigChange = (key, value) => {
    onConfigChange({ ...config, [key]: value });
  };


  return (
    <Card className={`configuration-panel ${isOpen ? "open" : "closed"}`}>
      <Card.Header 
        className="config-header d-flex align-items-center"
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        style={{ cursor: "pointer" }}
        tabIndex={0}
        role="button"
        aria-expanded={isOpen}
        aria-label="Toggle configuration panel"
      >
        <div className="d-flex align-items-center">
                        {/* <Settings size={16} className="me-2" />
                         */}
          <img src={settings} alt="settings"/>
          <span className="configHead">View Configuration</span>
        </div>
        <span className="chevronStyle">{isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
        
      </Card.Header>
      
      {isOpen && (
        <Card.Body className="config-body">
            <div className="config-option">
              <div className="config-option-header">
                <label htmlFor="streaming-switch" className="config-label">
                  Enable Streaming RAG
                </label>
                <input
                  type="checkbox"
                  id="streaming-switch"
                  checked={config.enableStreaming}
                  onChange={(e) => handleConfigChange("enableStreaming", e.target.checked)}
                  className="config-toggle"
                />
                
              </div>
              <small className="text-muted config-description">
                Real-time token generation for better user experience
              </small>
            </div>
             <div className="config-option">
              <div className="config-option-header">
               
                <label htmlFor="reranking-switch" className="config-label">
                  Re-rank Relevant Sources
                </label>
                 <input
                  type="checkbox"
                  id="reranking-switch"
                  checked={config.enableReranking}
                  onChange={(e) => handleConfigChange("enableReranking", e.target.checked)}
                  className="config-toggle"
                />
              </div>
              <small className="text-muted config-description">
                Use LLM-based document reranking for better relevance
              </small>
            </div>

            <div className="config-option">
              <div className="config-option-header">
                
                <label htmlFor="directqa-switch" className="config-label">
                  Direct Q&A Mode
                </label>
                <input
                  type="checkbox"
                  id="directqa-switch"
                  checked={config.enableDirectQA}
                  onChange={(e) => handleConfigChange("enableDirectQA", e.target.checked)}
                  className="config-toggle"
                />
              </div>
              <small className="text-muted config-description">
                Reduces content pollution by not maintaing chat history
              </small>
            </div>
          {/* <div className="config-tabs mb-1">
            <div className="btn-group w-100" role="group" aria-label="Configuration tabs">
              <Button
                variant={activeTab === "settings" ? "primary" : "outline-secondary"}
                size="sm"
                onClick={() => setActiveTab("settings")}
                aria-pressed={activeTab === "settings"}
              >
                Settings
              </Button>
              <Button
                variant={activeTab === "system" ? "primary" : "outline-secondary"}
                size="sm"
                onClick={() => setActiveTab("system")}
                aria-pressed={activeTab === "system"}
              >
                System
              </Button>
            </div>
          </div>

          {activeTab === "settings" && renderSettingsTab()}
          {activeTab === "system" && renderSystemTab()} */}

          <div className="config-summary p-2 bg-light rounded">
            <div className="configHeads">Current Mode:</div>
            <small className="">
              {config.enableStreaming ? "Streaming RAG" : "Regular RAG"}
            </small> <br/>
            <small className="">
              {config.enableReranking ? "With" : "Without"} reranking
            </small>
          </div>
        </Card.Body>
      )}
    </Card>
  );
};

ConfigurationPanel.propTypes = {
  config: PropTypes.shape({
    enableStreaming: PropTypes.bool.isRequired,
    enableReranking: PropTypes.bool.isRequired,
    enableDirectQA: PropTypes.bool.isRequired,
  }).isRequired,
  onConfigChange: PropTypes.func.isRequired,
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  systemInfo: PropTypes.object,
};

export default ConfigurationPanel; 