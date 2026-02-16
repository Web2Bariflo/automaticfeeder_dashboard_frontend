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

  // ✅ Added BMS-related states
  const [batteryState, setBatteryState] = useState("idle"); // discharged | idle | charging | full
  const [acPowerStatus, setAcPowerStatus] = useState("OFF"); // ON | OFF
  const [bmsOnlineStatus, setBmsOnlineStatus] = useState("offline"); // online | offline
  const [bmsEvents, setBmsEvents] = useState([]); // list of latest BMS events

    // ✅ Added BMS-related states
  const [batteryState, setBatteryState] = useState("idle"); // discharged | idle | charging | full
  const [acPowerStatus, setAcPowerStatus] = useState("OFF"); // ON | OFF
  const [bmsOnlineStatus, setBmsOnlineStatus] = useState("offline"); // online | offline
  const [bmsEvents, setBmsEvents] = useState([]); // list of latest BMS events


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

      // ✅ Subscribe to all existing required topics
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/system/alive");
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/auto/status");
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/system/alert");
      mqttClient.subscribe("auto_feeder/BFL_FdtryA001/manual/status");

<<<<<<< HEAD
=======

>>>>>>> 4e285e5ab9d058c09a2834703c4754d384f322a1
      // ✅ Subscribe to new BMS topics
      mqttClient.subscribe("bms/BFL_FdtryA001/battery_state");
      mqttClient.subscribe("bms/BFL_FdtryA001/ac");
      mqttClient.subscribe("bms/BFL_FdtryA001/online");
      mqttClient.subscribe("bms/BFL_FdtryA001/event");
    });

    mqttClient.on("message", (topic, payload, packet) => {
      const message = payload.toString();
      setMessages((prev) => [...prev, { topic, message }]);

      // ✅ Process feed/sprinkle data (existing logic)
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

      // ✅ Process Wi-Fi status (existing)
      if (topic === "auto_feeder/BFL_FdtryA001/system/alive") {
        setReceivedWifiStatus({
          status: message,
          timestamp: Date.now(),
        });
      }

      // ✅ Process alert message (existing)
      if (topic === "auto_feeder/BFL_FdtryA001/system/alert") {
        setAlertMessage(message);
        console.log("🚨 Alert received:", message);
      }

      // ✅ Handle new BMS topics
<<<<<<< HEAD
  switch (topic) {
    case "bms/BFL_FdtryA001/battery_state":
      setBatteryState(message);
      console.log("🔋 Battery State:", message);
      break;

    case "bms/BFL_FdtryA001/ac":
      setAcPowerStatus(message);
      console.log("⚡ AC Power:", message);
      break;

    case "bms/BFL_FdtryA001/online":
      setBmsOnlineStatus(message);
      console.log("🟢 BMS Online Status:", message);
      break;

    case "bms/BFL_FdtryA001/event":
      console.log("📢 BMS Event:", message); // raw payload only
      setBmsEvents((prev) => [{ message }, ...prev.slice(0, 9)]);
      break;

    default:
      break;
  }
=======
      switch (topic) {
        case "bms/BFL_FdtryA001/battery_state":
          setBatteryState(message);
          console.log("🔋 Battery State:", message);
          break;

        case "bms/BFL_FdtryA001/ac":
          setAcPowerStatus(message);
          console.log("⚡ AC Power:", message);
          break;

        case "bms/BFL_FdtryA001/online":
          setBmsOnlineStatus(message);
          console.log("🟢 BMS Online Status:", message);
          break;

        case "bms/BFL_FdtryA001/event":
          console.log("📢 BMS Event:", message); // raw payload only
          setBmsEvents((prev) => [{ message }, ...prev.slice(0, 9)]);
          break;

        default:
          break;
      }
>>>>>>> 4e285e5ab9d058c09a2834703c4754d384f322a1
    });

    // });

    mqttClient.on("error", (err) => console.error("❌ MQTT error", err));
    mqttClient.on("close", () => {
      console.warn("⚠️ MQTT connection closed");
      setIsConnected(false);
    });

    setClient(mqttClient);
    return () => mqttClient.end(); // Cleanup on unmount
  }, []);

  // ✅ Publish function (existing)
  const publishMessage = (topic, message) => {
    if (client && client.connected) {
      client.publish(topic, message);
      console.log(`🚀 Published to ${topic}:`, message);
    } else {
      console.warn("❌ MQTT client not connected");
    }
  };

<<<<<<< HEAD
  // ✅ Store logged user (existing)
=======
>>>>>>> 4e285e5ab9d058c09a2834703c4754d384f322a1
  const storeDataInLS = (userData) => {
    setLoggedUserData(userData);
    return localStorage.setItem("loggedData", JSON.stringify(userData));
  };

  return (
    <MqttContext.Provider
      value={{
        // Existing context values
        client,
        isConnected,
        messages,
        publishMessage,
        autoLog,
        receivedWifiStatus,
        alertMessage,
        storeDataInLS,
        loggedUserData,

<<<<<<< HEAD
=======

>>>>>>> 4e285e5ab9d058c09a2834703c4754d384f322a1
        // ✅ New BMS context values
        batteryState,
        acPowerStatus,
        bmsOnlineStatus,
        bmsEvents,
      }}
    >
      {children}
    </MqttContext.Provider>

  );
};

export const useMqtt = () => useContext(MqttContext);
