import { Outlet, Navigate } from "react-router-dom";

const PrivateRoutes = () => {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const isSignedUp = localStorage.getItem("isSignedUp") === "true";

  return isLoggedIn ? <Outlet/> : <Navigate to="/signin" />;
};

export default PrivateRoutes;

// const PrivateRoutes = () => {
//      let auth = {'token':false}
//      return(
//          auth.token ? <Outlet/> : <Navigate to="/signin"/>
//      )
// }
