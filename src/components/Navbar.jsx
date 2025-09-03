import { Outlet } from "react-router-dom";
import TopNavbar from "./TopNavBar";

const NavbarLayout = () => (
  <>
    <TopNavbar />
    <Outlet />
  </>
);

export default NavbarLayout;
