import { createContext, useContext, useMemo, useState } from "react";
import PropTypes from "prop-types";

const HistoryContext = createContext();

export const useHistory = () => useContext(HistoryContext);

export const HistoryProvider = ({ children }) => {
  const [isTrue, setIsTrue] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const value = useMemo(
    () => ({
      isTrue,
      setIsTrue,
      isCollapsed,
      setIsCollapsed,
    }),
    [isTrue, isCollapsed],
  );

  return (
    <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
  );
};

HistoryProvider.propTypes = {
  children: PropTypes.object,
};

export default HistoryContext;
