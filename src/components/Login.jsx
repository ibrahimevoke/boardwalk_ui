import { useEffect, useState } from "react";
import "../styles/login.css";
import Landus_logo from "../assets/icons/bwp_logo.svg";
import {
  CONTINUE_TO_ISERIES_ASSISTANT,
  CONTINUE_WITH_AUTHENTICATOR,
  WELCOME_BACK_LABEL,
  WELCOME_BACK,
} from "../constants/constants";
import { Button } from "react-bootstrap";
import { useAuth } from "../services/Config/UserContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const { activeAccount, loginRedirect } = useAuth();
  const [selectedOption, setSelectedOption] = useState("");

  const signIn = (val) => {
    setSelectedOption(val);
    if (val === CONTINUE_WITH_AUTHENTICATOR) {
      loginRedirect();
    }
  };

  useEffect(() => {
    if (activeAccount) {
      navigate("/bwp");
    }
  }, [activeAccount, navigate]);

  return (
    <div className="login-wrapper">
      {/* Floating Login Box on the Right */}
      <div className="login-cred-section">
        <div className="login-logo-image">
          <img
            className="logo-img"
            src={Landus_logo}
            alt="landus-logo"
            height="60"
            width="120"
          />
        </div>
        <div className="login-options">
          <div className="welcome-back-login-text">{WELCOME_BACK}</div>
          <span className="welcome-back-label">{WELCOME_BACK_LABEL}</span>
          <Button
            variant="transparent"
            onClick={() => signIn(CONTINUE_WITH_AUTHENTICATOR)}
            className={
              selectedOption === CONTINUE_WITH_AUTHENTICATOR
                ? "login-option-btn login-selected"
                : "login-option-btn"
            }
          >
            {CONTINUE_WITH_AUTHENTICATOR}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Login;
