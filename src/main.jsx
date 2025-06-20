import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import React from 'react'
import { MqttProvider } from './mqttstore/MqttContext.jsx'

createRoot(document.getElementById('root')).render(
  <MqttProvider><App /></MqttProvider>,
  // <StrictMode>
  //   <App />
  // </StrictMode>,
)
