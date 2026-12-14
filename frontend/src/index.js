import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import * as serviceWorker from './serviceWorker';

/**---------------------------------------------------------------
 * ReactDOM.render()
 * Mount the React editor in the HTML root and disable the service worker.
 *---------------------------------------------------------------*/
ReactDOM.render(<React.StrictMode><App /></React.StrictMode>, document.getElementById("root"));
serviceWorker.unregister();
