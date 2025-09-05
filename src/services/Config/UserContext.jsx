import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { loginRequest, isInIframe } from "../../../authConfig";
import { useMsal } from "@azure/msal-react";
import { EventType } from "@azure/msal-browser"; // ADD THIS IMPORT
import PropTypes from "prop-types";

const UserContext = createContext();

export const useAuth = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const { instance } = useMsal();
  const [activeAccount, setActiveAccount] = useState(
    instance.getActiveAccount()
  );

  useEffect(() => {
    const callbackId = instance.addEventCallback((event) => {
      // FIX: Use proper EventType constants
      if (
        event.eventType === EventType.LOGIN_SUCCESS ||
        event.eventType === EventType.ACQUIRE_TOKEN_SUCCESS
      ) {
        console.log("MSAL Event:", event.eventType);
        const account = instance.getActiveAccount();
        setActiveAccount(account);
        console.log("Active account updated:", account?.name);
      }
    });

    return () => {
      if (callbackId) {
        instance.removeEventCallback(callbackId);
      }
    };
  }, [instance]);

  // FIX: Make login async and handle response
  const login = useCallback(async () => {
    try {
      let response;
      if (isInIframe()) {
        response = await instance.loginPopup({
          ...loginRequest,
          redirectUri: undefined,
        });
      } else {
        response = await instance.loginPopup({
          ...loginRequest,
          redirectUri: "/redirect",
        });
      }

      // FIX: Set active account after successful login
      if (response && response.account) {
        console.log(
          "Login successful, setting active account:",
          response.account.name
        );
        instance.setActiveAccount(response.account);
        setActiveAccount(response.account);
      }
    } catch (error) {
      console.log("Login error:", error);
    }
  }, [instance]);

  const loginRedirect = useCallback(async () => {
    if (isInIframe()) {
      return await login();
    } else {
      try {
        await instance.loginRedirect(loginRequest);
      } catch (error) {
        console.log("Redirect login error:", error);
      }
    }
  }, [instance, login]);

  const logout = useCallback(async () => {
    try {
      if (isInIframe()) {
        await instance.logoutPopup({
          account: instance.getActiveAccount(),
          mainWindowRedirectUri: undefined,
        });
      } else {
        await instance.logoutPopup({
          mainWindowRedirectUri: "/",
          account: instance.getActiveAccount(),
        });
      }
      setActiveAccount(null);
    } catch (error) {
      console.log("Logout error:", error);
      setActiveAccount(null);
    }
  }, [instance]);

  const logoutRedirect = useCallback(async () => {
    if (isInIframe()) {
      return await logout();
    } else {
      try {
        await instance.logoutRedirect();
        setActiveAccount(null);
      } catch (error) {
        console.log("Logout redirect error:", error);
        return await logout();
      }
    }
  }, [instance, logout]);

  const value = useMemo(
    () => ({ activeAccount, login, loginRedirect, logout, logoutRedirect }),
    [activeAccount, login, loginRedirect, logout, logoutRedirect]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

UserProvider.propTypes = {
  children: PropTypes.object,
};

export default UserContext;
