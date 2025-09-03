import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { getUserId } from "../EmployeeDetailServices";
import { useAuth } from "./UserContext";
import PropTypes from "prop-types";

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
  const [userError, setUserError] = useState(null);
  const { activeAccount } = useAuth();

  useEffect(() => {
    const email = activeAccount?.username;
    const getData = async () => {
      try {
        const result = await getUserId(email);
        setUserData(result);
      } catch (err) {
        setUserError(err.message);
      }
    };
    if (activeAccount) {
      getData();
    }
  }, [activeAccount]);

  const value = useMemo(() => ({ userData, userError }), [userData, userError]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

DataProvider.propTypes = {
  children: PropTypes.object,
};

export const useData = () => useContext(DataContext);
