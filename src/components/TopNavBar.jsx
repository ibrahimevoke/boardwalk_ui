import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { useEffect, useRef, useState } from "react";
import logoutIcon from "../assets/icons/logout-img.svg";
import signInIcon from "../assets/icons/sign-in.svg";
import dashboard_logo from "../assets/icons/dashboard_logo.svg";
import "../styles/topNavBar.css";
import {
  LOGOUT,
  SIGN_OUT_USING_POP_UP,
  SIGN_IN,
  BWP_ISERIES_ASSISTANT,
} from "../constants/constants";
import { Link, useNavigate } from "react-router-dom";
import { Overlay, Popover } from "react-bootstrap";
import { useAuth } from "../services/Config/UserContext";
import UseWindowSize from "./UseWindowSize";

const TopNavbar = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState();
  const [email, setEmail] = useState();
  const [initials, setInitials] = useState("");
  const [show, setShow] = useState(false);
  const [target, setTarget] = useState(null);
  const ref = useRef(null);
  const popoverRef = useRef(null); // Ref for the Popover
  const size = UseWindowSize();

  const { activeAccount, logout } = useAuth();

  const handleClick = (event) => {
    setShow(!show);
    setTarget(event.target);
  };

  const handleLogoutPopup = () => {
    logout();
    navigate("/");
  };

  // Close Popover on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If the click is outside both target and overlay container
      if (
        ref.current &&
        !ref.current.contains(event.target) &&
        target &&
        !target.contains(event.target)
      ) {
        setShow(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [target]);

 useEffect(() => {
  if (activeAccount) {
    const name = activeAccount.name || "";
    setUserName(name);
    setEmail(activeAccount.username);

    let initials = "";

    const firstChar = name.trim().charAt(0).toUpperCase();
    const commaIndex = name.indexOf(',');

    if (commaIndex !== -1 && commaIndex + 1 < name.length) {
      const afterCommaChar = name
        .substring(commaIndex + 1)
        .trim()
        .charAt(0)
        .toUpperCase();
      initials = `${firstChar}${afterCommaChar}`;
    } else {
      // Fallback to first and last word initials
      const parts = name.trim().split(/\s+/); // split by any space
      const firstInitial = parts[0]?.charAt(0).toUpperCase() || "";
      const lastInitial = parts.length > 1 ? parts[parts.length - 1].charAt(0).toUpperCase() : "";
      initials = `${firstInitial}${lastInitial}`;
    }

    setInitials(initials);
  }
}, [userName, activeAccount, size]);


  return (
    <nav className="top-navbar">
      <div className="top-navbar-container">
        {size.width > 720 && (
          <div className="logo">
            <img            
              src={dashboard_logo}
              alt="landus-logo"
           
            />
            <span className="slash">|</span>
            <div className="logo-text">
              <Link to="/bwp" className="navbar-link">
                <span className="logo-name">{BWP_ISERIES_ASSISTANT}</span>
              </Link>
            </div>
          </div>
        )}
        <div className="user-info">
          <AuthenticatedTemplate>
            <div className="user-badge user-badge-avatar">{initials}</div>
            <div className="user-txt">
              <span className="username-txt">{userName}</span>
              <span className="email-txt">{email}</span>
            </div>
            <div ref={ref}>
              <img
                className="logout-icon"
                src={logoutIcon}
                alt={LOGOUT}
                onClick={handleClick}
              />
              <Overlay
                show={show}
                target={target}
                placement="bottom"
                container={ref}
                containerPadding={20}
              >
                <Popover
                  id="popover-contained"
                  ref={(node) => {
                    popoverRef.current = node;
                  }}
                >
                  <Popover.Body>
                    <p className="logout-link" onClick={handleLogoutPopup}>
                      {SIGN_OUT_USING_POP_UP}
                    </p>
                  </Popover.Body>
                </Popover>
              </Overlay>
            </div>
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            <div className="user-txt">
              <Link to="/" className="username-txt">
                <img className="logout-icon" src={signInIcon} alt={SIGN_IN} />
              </Link>
            </div>
          </UnauthenticatedTemplate>
        </div>
      </div>
    </nav>
  );
};

export default TopNavbar;
