import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./page/HomePage/HomePage";
import "./index.css";
import APIRegistration from "./page/APIRegistration/APIRegistration";
import SignIn from "./page/Auth/SignIn/SignIn";
import SignUp from "./page/Auth/SignUp/SignUp";
import PrivateRoutes from "./utils/PrivateRoutes";
import { UserProfileProvider } from "./context/UserProfileContext";
import { SnackbarProvider, enqueueSnackbar } from "notistack";

function App() {
  return (
    <SnackbarProvider>
      <BrowserRouter>
        <UserProfileProvider>
          <Routes>
            <Route element={<PrivateRoutes />}>
              <Route element={<HomePage />} path="/" exact />
              <Route element={<APIRegistration />} path="/api-registration" />
            </Route>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/signin" element={<SignIn />} />
          </Routes>
        </UserProfileProvider>
      </BrowserRouter>
    </SnackbarProvider>
  );
}

export default App;
