import "./App.css";
import PropTypes from "prop-types";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MsalProvider } from "@azure/msal-react";
import NavbarLayout from "./components/Navbar";
import ReactWebChatContainer from "./components/bwpAssistant";
import ErrorBoundary from "./components/ErrorBoundary";
import Login from "./components/Login";
import Footer from "./components/footer";
import PageNotFound from "./components/default";
import { UserProvider } from "./services/Config/UserContext";
import { HistoryProvider } from "./services/Config/HistoryContext";

const AppContent = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === "/";

  return (
    <>
      <Routes>
        <Route path="/" element={<Login />}></Route>
        <Route element={<NavbarLayout />}>
          <Route
            path="/bwp"
            element={<ReactWebChatContainer />}
          ></Route>
          <Route path="*" element={<PageNotFound />}></Route>
        </Route>
      </Routes>
      {!isLoginPage && <Footer />}
    </>
  );
};

const App = ({ instance }) => {
  return (
    <MsalProvider instance={instance}>
      <ErrorBoundary>
        <UserProvider>
          <HistoryProvider>
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </HistoryProvider>
        </UserProvider>
      </ErrorBoundary>
    </MsalProvider>
  );
};

App.propTypes = {
  instance: PropTypes.object,
};

export default App;
