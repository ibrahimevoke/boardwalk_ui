import React, { createContext, useCallback, useContext, useMemo } from "react";
import { loginRequest } from "../../../authConfig";
import { useMsal } from "@azure/msal-react";
import PropTypes from "prop-types";

const UserContext = createContext();

export const useAuth = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const { instance } = useMsal();
  let activeAccount;

  if (instance) {
    activeAccount = instance.getActiveAccount();
  }

  const login = useCallback(() => {
    instance
      .loginPopup({
        ...loginRequest,
        redirectUri: "/redirect",
      })
      .catch((error) => console.log(error));
  }, [instance]);

  const loginRedirect = useCallback(() => {
    instance.loginRedirect(loginRequest).catch((error) => console.log(error));
  }, [instance]);

  const logout = useCallback(() => {
    instance
      .logoutPopup({
        mainWindowRedirectUri: "/", // redirects the top level app after logout
        account: instance.getActiveAccount(),
      })
      .catch((error) => console.log(error));
  }, [instance]);

  const logoutRedirect = useCallback(() => {
    instance.logoutRedirect().catch((error) => console.log(error));
  }, [instance]);

  const value = useMemo(
    () => ({ activeAccount, login, loginRedirect, logout, logoutRedirect }),
    [activeAccount, login, loginRedirect, logout, logoutRedirect],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

UserProvider.propTypes = {
  children: PropTypes.object,
};

export default UserContext;
