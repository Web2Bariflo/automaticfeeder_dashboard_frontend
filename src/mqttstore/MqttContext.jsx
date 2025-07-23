import React, { createContext, useEffect, useState } from "react";
import mqtt from "mqtt";
import { useContext } from "react";

export const MqttContext = createContext();

export const MqttProvider = ({ children }) => {
  const [client, setClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [autoLog, setAutoLog] = useState([]);
  const [receivedWifiStatus, setReceivedWifiStatus] = useState("Disconnected");
  const [alertMessage, setAlertMessage] = useState(""); // ✅ Alert state
  const [loggedUserData, setLoggedUserData] = useState(null);


  useEffect(() => {
    const mqttClient = mqtt.connect({
      hostname: "mqttbroker.bc-pl.com",
      port: 443,
      protocol: "wss",
      path: "/mqtt",
      username: "mqttuser",
      password: "Bfl@2025",
    });

    mqttClient.on("connect", () => {
      console.log("✅ MQTT connected");
      setIsConnected(true);

      // ✅ Subscribe to all required topics
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/system/alive");
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/auto/status");
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/system/alert");
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/manual/status");
    });

    mqttClient.on("message", (topic, payload , packet) => {
      const message = payload.toString();
      setMessages((prev) => [...prev, { topic, message }]);

      // ✅ Process feed/sprinkle data
      if (topic === "topic/subscribe/data") {
        try {
          const data = JSON.parse(message);
          const { feedRate, sprinkleRate } = data;

          if (feedRate && sprinkleRate) {
            const logEntry = {
              timestamp: new Date().toLocaleString(),
              feedRate,
              sprinkleRate,
            };
            setAutoLog((prev) => [...prev, logEntry]);
          }
        } catch (error) {
          console.error("❌ Failed to parse JSON from topic/subscribe/data", error);
        }
      }

      if (packet.retain) return;

      // ✅ Process Wi-Fi status
      if (topic === "auto_feeder/BFL_FdtryA001/system/alive") {
        setReceivedWifiStatus({
          status: message,
          timestamp: Date.now(),
        });
      }

      // ✅ Process alert message
      if (topic === "auto_feeder/BFL_FdtryA001/system/alert") {
        setAlertMessage(message);
        console.log("🚨 Alert received:", message);
      }
    });

    mqttClient.on("error", (err) => console.error("❌ MQTT error", err));
    mqttClient.on("close", () => {
      console.warn("⚠️ MQTT connection closed");
      setIsConnected(false);
    });

    setClient(mqttClient);
    return () => mqttClient.end(); // Cleanup on unmount
  }, []);

  // ✅ Publish function
  const publishMessage = (topic, message) => {
    if (client && client.connected) {
      client.publish(topic, message);
      console.log(`🚀 Published to ${topic}:`, message);
    } else {
      console.warn("❌ MQTT client not connected");
    }
  };
  
    const storeDataInLS = (userData) => {
    setLoggedUserData(userData);
    return localStorage.setItem("loggedData", JSON.stringify(userData))
  }
  return (
    <MqttContext.Provider
      value={{
        client,
        isConnected,
        messages,
        publishMessage,
        autoLog,
        receivedWifiStatus,
        alertMessage,
        storeDataInLS,
        loggedUserData,
      }}
    >
      {children}
    </MqttContext.Provider>
    
  );
};

export const useMqtt = () => useContext(MqttContext);
