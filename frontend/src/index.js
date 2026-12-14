import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import * as serviceWorker from './serviceWorker';

import { loadEditor } from "./utils/apiClient";

loadEditor().then(() => {
  ReactDOM.render(<React.StrictMode><App /></React.StrictMode>, document.getElementById("root"));
}).catch(() => {
  document.getElementById("root").textContent = "Start the Flask backend with npm run backend, then refresh.";
});
serviceWorker.unregister();
