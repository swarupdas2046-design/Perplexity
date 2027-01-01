import { createRoot } from "react-dom/client";
import "./index.css";
import AppRoute from "./app/routes/appRoute.jsx";
import { Provider } from "react-redux";
import { reduxStore } from "./app/store/app.store.js";
createRoot(document.getElementById("root")).render(
  <Provider store={reduxStore}>
    <AppRoute />
  </Provider>,
);
