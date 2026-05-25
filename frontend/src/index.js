import React, { useEffect, useState, useMemo } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import App from "./App";
import AuthForm from "./AuthForm";

const container = document.getElementById("root");
const root = createRoot(container);

const sessionExists = Boolean(localStorage.getItem("session"));
//const sessionExists = true; // For testing purposes, you can set this to true or false to see the behavior of both components.
const RootComponent = sessionExists ? App : AuthForm;

root.render(
  <React.StrictMode>
    <RootComponent />
  </React.StrictMode>
);
