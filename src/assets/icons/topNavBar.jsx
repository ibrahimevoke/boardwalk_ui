import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { React, useEffect, useRef, useState } from "react";
import Evoke_logo from "../../assets/icons/ega-logo.svg";
import NotifyIcon from "../../assets/icons/notify-icon.svg";
import logoutIcon from "../../assets/icons/logout-img.svg";
import signInIcon from "../../assets/icons/sign-in.svg";
import "../../styles/topNavBar.css";
import "../../styles/sidebar.css";
import {
  CENTER,
  EGA,
  EVOKE_GENAI,
  LOGOUT,
  SIGN_OUT_USING_POP_UP,
  SIGN_OUT_USING_REDIRECT,
  NOTIFICATION,
  SIGN_IN,
} from "../../constants/constants";
import { Link, useNavigate } from "react-router-dom";
import { Overlay, Popover } from "react-bootstrap";
import HamburgerIcon from "../../assets/icons/hamburger.svg";
import { useAuth } from "../../services/Config/userContext";
import useWindowSize from "./useWindowSize";
import SideMenu from "./sideMenu";

const TopNavbar = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState();
  const [email, setEmail] = useState();
  const [initials, setInitials] = useState("");
  const [show, setShow] = useState(false);
  const [target, setTarget] = useState(null);
  const [showNavbar, setShowNavbar] = useState(false);
  const ref = useRef(null);
  const size = useWindowSize();

  const { activeAccount, logout, logoutRedirect } = useAuth();

  const handleClick = (event) => {
    setShow(!show);
    setTarget(event.target);
  };

  const handleLogoutPopup = () => {
    logout();
    navigate("/");
  };

  const handleLogoutRedirect = () => {
    logoutRedirect();
  };

  const handleShowNavbar = () => {
    setShowNavbar(!showNavbar);
  };

  useEffect(() => {
    if (activeAccount) {
      const usernameArr = activeAccount.name.split(" ");
      const firstName = usernameArr && usernameArr.length ? usernameArr[0] : "";
      const lastName =
        usernameArr.length > 1 ? usernameArr[usernameArr.length - 1] : "";
      setUserName(activeAccount.name);
      setEmail(activeAccount.username);
      setInitials(
        `${firstName.charAt(0).toUpperCase()}${lastName.charAt(0).toUpperCase()}`,
      );
    }
  }, [userName, activeAccount, size]);

  return (
    <nav className="top-navbar">
      <div className="top-navbar-container">
        {size.width > 720 && (
          <div className="logo">
            <img
              className="logo-img"
              src={Evoke_logo}
              alt="evoke-logo"
              height="36px"
              width="36px"
            />
            <span className="slash">|</span>
            <div className="logo-text">
              <Link to="/home" className="navbar-link">
                <span className="logo-name">
                  {EGA} {CENTER}
                </span>
              </Link>
              <span className="evoke-genai">{EVOKE_GENAI}</span>
            </div>
          </div>
        )}
        <img
          className="menu-icon"
          src={HamburgerIcon}
          alt="menu-items"
          onClick={handleShowNavbar}
        />
        {showNavbar && (
          <div className={`sidebar-nav-elements  ${showNavbar && "active"}`}>
            <SideMenu></SideMenu>
          </div>
        )}
        <div className="user-info">
          <AuthenticatedTemplate>
            <div className="notification-wrapper">
              <img
                className="notification-icon"
                src={NotifyIcon}
                alt={NOTIFICATION}
              />
              <div className="notification-text">{NOTIFICATION}</div>
            </div>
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
                <Popover id="popover-contained">
                  <Popover.Body>
                    <p className="logout-link" onClick={handleLogoutPopup}>
                      {SIGN_OUT_USING_POP_UP}
                    </p>
                    <p className="logout-link" onClick={handleLogoutRedirect}>
                      {SIGN_OUT_USING_REDIRECT}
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
