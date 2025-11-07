// automatic feeder dashbaord (auto / mannual mode):
import React, { useContext, useState, useEffect, useRef } from 'react';
import { MqttContext } from '../mqttstore/MqttContext.jsx';
import axios from 'axios';
// import { IoWifiSharp } from 'react-icons/io5'; 
import { IoWifiSharp, IoBatteryFull, IoBatteryHalf, IoBatteryDead , IoArrowForwardSharp } from 'react-icons/io5';
import { IoFlash } from "react-icons/io5";

const apiUrl = import.meta.env.VITE_API_URL;
import { useNavigate } from "react-router-dom";


const AutomaticFeederDashboard = () => {
  const { publishMessage, receivedAutoData, lastMessages, receivedWifiStatus, client, isConnected, alertMessage, batteryState,
    acPowerStatus,
    bmsOnlineStatus,
    bmsEvents, IoBatteryCharging } = useContext(MqttContext);

  const [mode, setMode] = useState(() =>
    localStorage.getItem('feeder_mode') || 'auto'
  );

  const navigate = useNavigate();


  // Separate states for auto and manual modes
  const [autoFeedRate, setAutoFeedRate] = useState("");
  const [autoSprinkleRate, setAutoSprinkleRate] = useState("");
  const [manualFeedRate, setManualFeedRate] = useState("");
  const [manualSprinkleRate, setManualSprinkleRate] = useState("");
  const [schedule, setSchedule] = useState([{ start: '', end: '' }]);
  const [autoLog, setAutoLog] = useState([]);
  const [manualLog, setManualLog] = useState([]);
  const [wifiStatus, setWifiStatus] = useState("Disconnected");
  const [shouldSubmitAutoLog, setShouldSubmitAutoLog] = useState(false);
  const [cycleStatus, setCycleStatus] = useState('incomplete'); // or 'complete'
  const [alertmessage, setAlertmessage] = useState("unknown");
  const DEFAULT_FEED_RATE = "60";
  const DEFAULT_SPRINKLE_RATE = "3000";
  const [lastKnownFeedRate, setLastKnownFeedRate] = useState(DEFAULT_FEED_RATE);
  const [lastKnownSprinkleRate, setLastKnownSprinkleRate] = useState(DEFAULT_SPRINKLE_RATE);
  const [activeAutoSchedules, setActiveAutoSchedules] = useState([]);
  const [autostatus, setAutoStatus] = useState("")
  const [manualstatus, setManualStatus] = useState("")
  const [alert, setAlert] = useState("");
  const [autotabledata, setAutoTableData] = useState([]);
  const [manualTableData, setManualTableData] = useState([]);
  const [manualSubmitPending, setManualSubmitPending] = useState(false);
  const [combinedTableData, setCombinedTableData] = useState([]);
<<<<<<< HEAD

  const [optionsData, setOptionsData] = useState([]);
  const [selected, setSelected] = useState("");

=======
>>>>>>> 1178d4e (updated code)
  const now = new Date();
  const ALLOWED_RATES = ["1000", "2000", "3000", "4000"];


<<<<<<< HEAD
  useEffect(() => {
    // Example API call
    async function fetchOptions() {
      const res = await axios.get(`${apiUrl}/feeder_predefiend/`)
      console.log(res);
      setOptionsData(res.data)
    }

    fetchOptions();
  }, []);
  console.log(selected);
=======
  const [batteryLevel, setBatteryLevel] = useState(0);
  const [batteryStatus, setBatteryStatus] = useState("Disconnected");
  const [visibleEvent, setVisibleEvent] = useState(null);
>>>>>>> 1178d4e (updated code)



  useEffect(() => {
    if (!client || !isConnected) return;
    // Subscribe to value1 and value2 topics when client connected
    client.subscribe("auto_feeder/BFL_FdtryA001/system/alive");
    client.subscribe("auto_feeder/BFL_FdtryA001/mode/status");
    client.subscribe("auto_feeder/BFL_FdtryA001/system/alert");

    // Define message handler
    const messageHandler = (topic, payload) => {
      const message = payload.toString();
      if (topic === "auto_feeder/BFL_FdtryA001/mode/status") {
        setCycleStatus(message.toLowerCase());
        // console.log("Cycle Status:", message);
      } else if (topic === "auto_feeder/BFL_FdtryA001/system/alert") {
        // console.log("🚨 Alert:", message);
        setAlert(message);
        // console.log("alertmessage", alert);
      } else if (topic === "auto_feeder/BFL_FdtryA001/auto/status") {
        console.log(message);
        setAutoStatus(message);
      } else if (topic === "auto_feeder/BFL_FdtryA001/manual/status") {
        console.log(message);
        setManualStatus(message);
      }
    };

    client.on("message", messageHandler);
    // Cleanup: unsubscribe and remove listener on unmount
    return () => {
      client.removeListener("message", messageHandler);
    };
  }, [client, isConnected]);

  // Handle incoming Wi-Fi status updates from MQTT
  {
    Array.isArray(lastMessages) && lastMessages.length > 0 && (
      <div className="bg-blue-100 px-3 py-1 rounded text-sm">
        Last: {lastMessages[lastMessages.length - 1].message}
      </div>
    )
  }
  // Effect to handle Wi-Fi status updates
  useEffect(() => {
    if (!receivedWifiStatus || receivedWifiStatus.status !== "alive") {
      setWifiStatus("Disconnected");
      return;
    }
    setWifiStatus("alive");
    const timer = setTimeout(() => {
      setWifiStatus("Disconnected");
    }, 3000);
    return () => clearTimeout(timer);
  }, [receivedWifiStatus]);


  // battery

  const getBatteryLevel = (state) => {
    switch (state) {
      case "discharged": return 10;
      case "idle": return 50;
      case "charging": return 75;
      case "full": return 100;
      default: return 0;
    }
  };

  const getBatteryIcon = () => {
    switch (batteryState?.toLowerCase()) {
      case "discharged":
        return <IoBatteryDead className="w-6 h-6 text-red-600" />;
      case "idle":
        return <IoBatteryHalf className="w-6 h-6 text-yellow-500" />;
      case "charging":
        return (
          <div className="relative">
            <IoBatteryFull className="w-6 h-6 text-blue-500" />
            <IoFlash className="absolute top-0 left-0 w-3 h-3 text-white animate-pulse" />
          </div>
        );
      case "full":
        return <IoBatteryFull className="w-6 h-6 text-green-600" />;
      default:
        return <IoBatteryLow className="w-6 h-6 text-gray-400" />;
    }
  };


  const getACIcon = () => acPowerStatus === "ON"
    ? <span className="text-green-600 font-semibold">⚡ AC ON</span>
    : <span className="text-red-600 font-semibold">⚠️ AC OFF</span>;

  const getBMSStatusIcon = () => bmsOnlineStatus === "online"
    ? <span className="text-green-600 font-semibold">● Online</span>
    : <span className="text-gray-400 font-semibold">● Offline</span>;


  // const renderBMSEvents = () => {
  //   return bmsEvents.map((e, i) => {
  //     let msg = "";
  //     switch (e.message) {
  //       case "charge_started": msg = "Battery charging started"; break;
  //       case "charge_stopped": msg = "Battery fully charged"; break;
  //       case "charge_timeout": msg = "Charging stopped - safety timeout"; break;
  //       case "ac_lost": msg = "⚠️ AC POWER LOST"; break;
  //       default: msg = e.message;
  //     }
  //     return <li key={i}>{msg} - {e.timestamp}</li>;
  //   });
  // };

  {/* 📢 Floating Event Message (Top-Right Corner) */ }
  {
    bmsEvents.length > 0 && (
      <div
        key={bmsEvents[0].message}
        className="fixed top-4 right-6 z-50 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold shadow-lg animate-pulse transition-all duration-300"
      >
        📢 {bmsEvents[0].message}
      </div>
    )
  }

  useEffect(() => {
    if (bmsEvents.length > 0) {
      const timer = setTimeout(() => {
        setBmsEvents([]);
      }, 5000); // remove after 5 seconds
      return () => clearTimeout(timer);
    }
  }, [bmsEvents]);

  useEffect(() => {
    if (receivedAutoData && receivedAutoData.feedRate && receivedAutoData.sprinkleRate) {
      setAutoFeedRate(receivedAutoData.feedRate);
      setAutoSprinkleRate(receivedAutoData.sprinkleRate);
    }
  }, [receivedAutoData]);

  const handleSetMode = (newMode) => {
    const now = new Date();
    if (newMode === "manual") {
      const isAutoCycleRunning = activeAutoSchedules.some(s => {
        if (!s.start || !s.end) return false;
        const [startH, startM] = s.start.split(':').map(Number);
        const [endH, endM] = s.end.split(':').map(Number);
        const startTime = new Date(now);
        const endTime = new Date(now);
        startTime.setHours(startH, startM, 0, 0);
        endTime.setHours(endH, endM, 0, 0);
        if (endTime <= startTime) {
          if (now >= startTime) {
            endTime.setDate(endTime.getDate() + 1);
          } else {
            startTime.setDate(startTime.getDate() - 1);
          }
        }
        return now >= startTime && now < endTime;
      });

      if (isAutoCycleRunning) {
        window.alert(alertmessage);
        return;
      }

      setAutoStatus("")
    }

    if (newMode === "auto") {
      const lastManual = manualLog[manualLog.length - 1];
      if (lastManual && !lastManual.manual_end_time) {
        window.alert(alertmessage);
        return;
      }

      setManualStatus("")
    }

    setMode(newMode);
    localStorage.setItem('feeder_mode', newMode);
    publishMessage('auto_feeder/BFL_FdtryA001/mode/switch', newMode);
  };

  useEffect(() => {
    if (receivedAutoData) {
      const { feedRate, sprinkleRate } = receivedAutoData;
      if (feedRate) {
        setAutoFeedRate(feedRate);
        setLastKnownFeedRate(feedRate);
      }
      if (sprinkleRate) {
        setAutoSprinkleRate(sprinkleRate);
        setLastKnownSprinkleRate(sprinkleRate);
      }
    }
  }, [receivedAutoData]);

  const formatDateTime = (date) => {
    const pad = (n) => String(n).padStart(2, '0');

    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1); // Month is 0-based
    const year = date.getFullYear();

    return `${hours}:${minutes} ${day}:${month}:${year}`;
  };


  // ✅ Battery topic subscription and message handling
  useEffect(() => {
    if (!client || !isConnected) return;

    // Subscribe to battery topic
    client.subscribe("auto_feeder/BFL_FdtryA001/system/battery");

    const handleBatteryMessage = (topic, payload) => {
      if (topic === "auto_feeder/BFL_FdtryA001/system/battery") {
        try {
          const message = JSON.parse(payload.toString());
          setBatteryLevel(message.level || 0);
          setBatteryStatus(message.status || "Disconnected");
        } catch {
          const level = parseInt(payload.toString());
          if (!isNaN(level)) setBatteryLevel(level);
          setBatteryStatus("Connected");
        }
      }
    };

    client.on("message", handleBatteryMessage);
    return () => {
      client.removeListener("message", handleBatteryMessage);
    };
  }, [client, isConnected]);

  const handleSetSchedule = () => {
    const usedFeedRate =
      autoFeedRate.trim() !== "" ? autoFeedRate : lastKnownFeedRate || DEFAULT_FEED_RATE;
    const usedSprinkleRate =
      autoSprinkleRate.trim() !== "" ? autoSprinkleRate : lastKnownSprinkleRate || DEFAULT_SPRINKLE_RATE;

    // Convert 12-hour time string (e.g. "11:31 AM") to 24-hour "HH:mm"
    const parseTime12to24 = (time12h) => {
      const [time, modifier] = time12h.split(" ");
      let [hours, minutes] = time.split(":").map(Number);
      if (modifier === "PM" && hours !== 12) hours += 12;
      if (modifier === "AM" && hours === 12) hours = 0;
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    };

    // Extract "HH:mm" from full date-time string like "11:31 23:07:2025"
    const extractTimeHHmm = (fullDateTimeStr) => {
      if (!fullDateTimeStr) return null;
      return fullDateTimeStr.split(" ")[0]; // just get "11:31" from "11:31 23:07:2025"
    };

    // Check if any slot start/end time pair exactly matches any from autotabledata 
    for (const slot of schedule) {
      const slotStart24 = parseTime12to24(slot.start);
      const slotEnd24 = parseTime12to24(slot.end);

      const duplicate = autotabledata.find(
        (log) =>
          extractTimeHHmm(log.auto_start_time) === slotStart24 &&
          extractTimeHHmm(log.auto_end_time) === slotEnd24
      );

      if (duplicate) {
        window.alert(
          `Cannot schedule slot ${slot.start} - ${slot.end} again as it already exists in schedule.`
        );
        return; // block scheduling
      }
    }

    // No duplicates found, proceed with your existing saving logic

    const enrichedSchedule = schedule.map((s) => {
      const start24 = parseTime12to24(s.start);
      const end24 = parseTime12to24(s.end);
      const now = new Date();

      const [startH, startM] = start24.split(":").map(Number);
      const [endH, endM] = end24.split(":").map(Number);

      const startTime = new Date(now);
      const endTime = new Date(now);
      startTime.setHours(startH, startM, 0, 0);
      endTime.setHours(endH, endM, 0, 0);
      if (endTime <= startTime) endTime.setDate(endTime.getDate() + 1);

      const duration = Math.round((endTime - startTime) / 60000); // minutes

      return {
        ...s,
        duration,
        fullStart: formatDateTime(startTime),
        fullEnd: formatDateTime(endTime),
      };
    });

<<<<<<< HEAD
    enrichedSchedule.forEach((s) => {
      const message = `${parseTime12to24(s.start)},${s.duration},${usedFeedRate},${usedSprinkleRate}`;
=======
    enrichedSchedule.forEach(s => {
      const message = `${s.start},${s.duration},${usedFeedRate},${usedSprinkleRate}`;
>>>>>>> 1178d4e (updated code)
      publishMessage("auto_feeder/BFL_FdtryA001/schedule", message);
    });

    const logs = enrichedSchedule.map((s) => ({
      auto_start_time: s.fullStart,
      auto_end_time: s.fullEnd,
      auto_feed_rate: usedFeedRate,
      auto_sprinkle_rate: usedSprinkleRate,
      auto_duration: String(s.duration),
      auto_status: "completed",
    }));

    setAutoLog(logs);
    setActiveAutoSchedules(enrichedSchedule);
    if (schedule.every((s) => s.start && s.end)) {
      setShouldSubmitAutoLog(true);
    }
  };


  const handleAbortAuto = () => {
    const now = new Date();

    publishMessage("auto_feeder/BFL_FdtryA001/auto/abort", "");

    const running = activeAutoSchedules.find(s => {
      if (!s.start || !s.end) return false;
      const [startH, startM] = s.start.split(":").map(Number);
      const [endH, endM] = s.end.split(":").map(Number);
      const start = new Date(now);
      const end = new Date(now);
      start.setHours(startH, startM, 0, 0);
      end.setHours(endH, endM, 0, 0);
      if (end <= start) end.setDate(end.getDate() + 1);
      return now >= start && now < end;
    });

    if (!running) return;

    const [startH, startM] = running.start.split(":").map(Number);
    const startTime = new Date(now);
    startTime.setHours(startH, startM, 0, 0);
    const abortDuration = Math.round((now - startTime) / (1000 * 60));

    const abortLog = {
      auto_start_time: `${startTime.getHours().toString().padStart(2, '0')}:${startTime.getMinutes().toString().padStart(2, '0')} ${startTime.getDate().toString().padStart(2, '0')}:${(startTime.getMonth() + 1).toString().padStart(2, '0')}:${startTime.getFullYear()}`,
      auto_end_time: "aborted",
      auto_feed_rate: autoFeedRate.trim() || lastKnownFeedRate || DEFAULT_FEED_RATE,
      auto_sprinkle_rate: autoSprinkleRate.trim() || lastKnownSprinkleRate || DEFAULT_SPRINKLE_RATE,
      auto_duration: String(abortDuration),
      auto_status: "aborted"
    };

    setAutoLog(prev => {
      const updated = [...prev];
      const index = updated.findIndex(log => log.auto_start_time === running.start);
      if (index !== -1) {
        updated[index] = abortLog;
      } else {
        updated.push(abortLog);
      }
      return updated;
    });

    setShouldSubmitAutoLog(true);
    setAutoFeedRate("");
    setAutoSprinkleRate("");
    setSchedule([{ start: "", end: "" }]);
    setActiveAutoSchedules([]);
    // console.log("🛑 Auto mode aborted.");
  };

  useEffect(() => {
    if (!shouldSubmitAutoLog) return;
    const allValid = autoLog.every(log =>
      log.auto_start_time &&
      log.auto_duration &&
      log.auto_feed_rate !== null &&
      log.auto_sprinkle_rate !== null &&
      (log.auto_end_time || log.auto_end_time === "aborted")
    );
    if (autoLog.length > 0 && allValid) {
      axios.post(`${apiUrl}/auto_feeder_post/`, autoLog)
        .then((res) => {
          // console.log("✅ Auto log sent successfully:", res.data);
          setShouldSubmitAutoLog(false);
        })
        .catch((err) => {
          // console.error("❌ Auto log error:", err);
          setShouldSubmitAutoLog(false);
        });
    }
  }, [shouldSubmitAutoLog, autoLog]);

  useEffect(() => {
    const tabledataone = async () => {
      try {
        const response = await axios.get(`${apiUrl}/auto_feeder_get`);
        setAutoTableData(response.data);
      } catch (err) {
        // console.error("error fatch logs", err)
      }
    };
    tabledataone();
    const intervalId = setInterval(() => {
      tabledataone();
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  // 🚨 Manual control handler
  const handleManualControl = async (cmd) => {
    const pad = (n) => String(n).padStart(2, '0');

    const timestamp = `${pad(now.getHours())}:${pad(now.getMinutes())} ` +
      `${pad(now.getDate())}:${pad(now.getMonth() + 1)}:${now.getFullYear()}`;

    // Publish the raw cmd value ("start" or "stop") directly to MQTT
    publishMessage('auto_feeder/BFL_FdtryA001/manual/control', cmd);

    if (cmd === 'start') {
      const entry = {
        manual_start_time: timestamp,
        manual_end_time: '',
        manual_feed_rate: manualFeedRate || 0,
        manual_sprinkle_rate: manualSprinkleRate || 0,

      };
      setManualLog((prev) => [...prev, entry]);
    } else if (cmd === 'stop') {
      setManualLog((prev) => {
        const updated = [...prev];
        const lastEntry = updated[updated.length - 1];

        if (lastEntry && !lastEntry.manual_end_time) {
          lastEntry.manual_end_time = timestamp;
          setManualSubmitPending(true); // ✅ trigger submit
        }
        return updated;
      });
    }
  };

  // ✅ Automatically send manualLog to backend
  useEffect(() => {
    if (!manualSubmitPending) return;
    const lastEntry = manualLog[manualLog.length - 1];
    if (lastEntry && lastEntry.manual_end_time) {
      axios
        .post(`${apiUrl}/manual_feeder_post/`, [lastEntry])
        .then((res) => {
          // console.log('✅ Manual log sent successfully:', res.data);
        })
        .catch((err) => {
          // console.error('❌ Manual log error:', err);
        })
        .finally(() => {
          setManualSubmitPending(false); // reset flag
        });
    }
  }, [manualSubmitPending, manualLog]);

  // ✅ Get manual logs table
  useEffect(() => {
    const mannualTable = async () => {
      try {
        const manualres = await axios.get(`${apiUrl}/manual_feeder_get`);
        setManualTableData(manualres.data);
      } catch (err) {
        // console.error('mannual error', err);
      }
    };
    mannualTable();

    const intervalId = setInterval(() => {
      mannualTable();
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  // ✅ Publish feed/sprinkle rates via MQTT
  const handleSetRates = () => {
    const message = `${manualFeedRate},${manualSprinkleRate}`;
    publishMessage('auto_feeder/BFL_FdtryA001/manual/set_rates', message);
  };

  // ✅ Handle alert messages (for auto status)
  useEffect(() => {
    if (!alertMessage) return;

    const msg = alertMessage.toLowerCase();

    if (msg.startsWith('auto event')) {
      const status = msg.split(':')[0].replace('auto event', '').trim();
      if (['scheduled', 'running', 'ended'].includes(status)) {
        setAutoStatus(status);
      }
    }
  }, [alertMessage]);

  useEffect(() => {
    if (!alertMessage) return;

    const msg = alertMessage.toLowerCase();

    if (msg.startsWith('auto event')) {
      const status = msg.split(':')[0].replace('auto event', '').trim();
      if (['scheduled', 'running', 'ended'].includes(status)) {
        setManualStatus(status);
      }
    }
  })

  // ✅ Manual abort logic (updated only this block)
  // const handleAbortManual = () => {
  //   const timestamp = new Date().toLocaleTimeString([], {
  //     hour: '2-digit',
  //     minute: '2-digit',
  //     hour12: false,
  //   });

  //   setManualLog((prev) => {
  //     const updated = [...prev];
  //     const lastEntry = updated[updated.length - 1];

<<<<<<< HEAD
  //     if (lastEntry && !lastEntry.manual_end_time) {
  //       // lastEntry.manual_end_time = 'aborted';
  //       // lastEntry.manual_status = 'aborted';
  //       setManualSubmitPending(true); // ✅ trigger submit only once
  //     }
  //     return updated;
  //   });

  //   setManualFeedRate('');
  //   setManualSprinkleRate('');
  //   // console.log('Manual mode aborted.');
  // };
=======
      if (lastEntry && !lastEntry.manual_end_time) {
        lastEntry.manual_end_time = 'aborted';
        lastEntry.manual_status = 'aborted';
        setManualSubmitPending(true); // ✅ trigger submit only once
      }
      return updated;
    });

    setManualFeedRate('');
    setManualSprinkleRate('');
    // console.log('Manual mode aborted.');
  };
>>>>>>> 1178d4e (updated code)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get(`${apiUrl}/get_alert/`);
        setCombinedTableData(res.data);
      } catch (err) {
        // console.error("Error fetching logs:", err);
      }
    };
    fetchLogs(); // initial call

    const intervalId = setInterval(() => {
      fetchLogs(); // polling every second
    }, 1000);
    return () => clearInterval(intervalId); // cleanup on unmount
  }, []);

  const getStatusColor = (status) => {
    const lower = status.toLowerCase();
<<<<<<< HEAD

    if (lower.includes("running")) {
      return "bg-green-500";
    } else if (lower.includes("stopped")) {
      return "bg-red-500"; // check this before 'stop'
    } else if (lower.includes("stop")) {
      return "bg-red-500";
    } else if (lower.includes("schedule") || lower.includes("starting soon")) {
      return "bg-yellow-400";
    } else {
      return "bg-white-50";
    }
  };

  const handleOptionSubmit = async () => {
    const selectedItem = optionsData.find(
      (item) => item.percentage === Number(selected)
    );

    if (selectedItem) {
      const res = await axios.post(`${apiUrl}/feeder/`, {
        "percentage": selectedItem.percentage
      })
      if (res.status === 201) {
        publishMessage('auto_feeder/BFL_FdtryA001/door/set_position', `${selectedItem.point_value}`);
        // console.log("Percentage:", selectedItem.percentage);
        // console.log("Point Value:", selectedItem.point_value);
      } else {
        console.log("api related error");
      }
    } else {
      console.log("No option selected or invalid selection");
    }
  };
=======
>>>>>>> 1178d4e (updated code)

    if (lower.includes("running")) {
      return "bg-green-500";
    } else if (lower.includes("stopped")) {
      return "bg-red-500"; // check this before 'stop'
    } else if (lower.includes("stop")) {
      return "bg-red-500";
    } else if (lower.includes("schedule") || lower.includes("starting soon")) {
      return "bg-yellow-400";
    } else {
      return "bg-white-50";
    }
  };

  return (
    <div className="flex flex-col h-full px-10">
      {/* Connection Status Panel */}
      <div className="flex items-center">

        {Array.isArray(lastMessages) && lastMessages.length > 0 && (
          (() => {
            const lastMessage = lastMessages[lastMessages.length - 1];
            return (
              <div className="bg-blue-100 px-3 py-1 rounded text-sm">
                Last: {lastMessage.message}
              </div>
            );
          })()
        )}
      </div>

      <div className="w-full space-y-6 mt-8">
        {/* Status Indicator on LEFT */}
        {/* Top Section: Mobile = vertical | Tablet+ = overlayed absolute */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0 relative w-full">

          {/* Status & Wi-Fi Row (only mobile) */}
          <div className="flex justify-between sm:block">
            {/* Status Indicator on LEFT */}


<div className="flex items-center gap-1 bg-gray-300 px-2 py-1 rounded shadow mt-6">
  {/* Status Dot */}
  <span
    className={`w-3 h-3 rounded-full ${
      cycleStatus === "complete"
        ? "bg-green-600"
        : cycleStatus === "incomplete"
        ? "bg-red-600"
        : cycleStatus === null || cycleStatus === "null"
        ? "bg-gray-400"
        : "bg-yellow-500"
    }`}
    title={`Cycle Status: ${
      cycleStatus === null || cycleStatus === "null" ? "Select Mode" : cycleStatus
    }`}
  />

  {/* Text + Conditional Arrow */}
  <span className="flex items-center gap-1 text-sm font-semibold text-gray-700 capitalize">
    {cycleStatus === null || cycleStatus === "null" ? "Select Mode" : cycleStatus}
    {(cycleStatus === null || cycleStatus === "null") && (
      <IoArrowForwardSharp className="text-gray-700 text-sm" />
    )}
  </span>
</div>


            {/* Wi-Fi Status (mobile right side) */}
            {/* 📢 Floating Event Message (Top-right, above both Wi-Fi and Battery) */}
            {/* {bmsEvents.length > 0 && (
              <div
                key={bmsEvents[0].message}
                className="fixed top-2 right-3 z-50 bg-blue-600 text-white text-xs font-semibold py-1 rounded-lg shadow-md animate-pulse sm:hidden"
              >
                📢 {bmsEvents[0].message}
              </div>
            )} */}

            {/* 📶 Wi-Fi + 🔋 Battery row (mobile only) */}
 {/* 📢 Event Message (Top-right above icons) */}
{bmsEvents.length > 0 && (
  <div
    key={bmsEvents[0].message}
    className="fixed top-2 right-3 z-50 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-lg shadow-md animate-pulse sm:hidden"
  >
    📢 {bmsEvents[0].message}
  </div>
)}

{/* 📶 Wi-Fi + 🔋 Battery + ⚡ AC Power Row (Mobile Only) */}
<div className="sm:hidden flex flex-col items-end absolute top-3 right-2">

  {/* One-line icon row */}
  <div className="flex items-center gap-3">
    {/* Wi-Fi Icon */}
    <IoWifiSharp
      className={`text-lg ${wifiStatus === "alive" ? "text-green-600" : "text-red-600"}`}
      title={wifiStatus === "alive" ? "Connected" : "Disconnected"}
    />

    {/* Battery Icon */}
    <div className="flex items-center gap-1">
    {getBatteryIcon()}

    
    </div>

    {/* AC Power Icon */}
    {acPowerStatus === "ON" ? (
      <IoFlash className="text-green-600 text-lg animate-pulse" title="AC ON" />
    ) : (
      
      <IoFlash className="text-red-600 text-lg" title="AC OFF" />
    )}
  </div>

  {/* Battery State Text (below icons) */}
  <span className="text-[11px] font-medium text-gray-700 mt-1 me-8">
    {batteryState
      ? batteryState.charAt(0).toUpperCase() + batteryState.slice(1)
      : "Unknown"}
  </span>
</div>




          </div>



          {/* Mode Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-center space-y-2 sm:space-y-0 sm:space-x-3 w-full">
            <span className="text-base font-medium text-gray-700 text-center sm:text-left">Select Mode:</span>

            <div className="inline-flex bg-gray-100 rounded-full p-1.5 self-center sm:self-auto">
              <button
                onClick={() => handleSetMode('auto')}
                className={`px-5 py-2 text-base rounded-full transition-all duration-200 ${mode === 'auto'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Auto
              </button>
              <button
                onClick={() => handleSetMode('manual')}
                className={`px-5 py-2 text-base rounded-full transition-all duration-200 ${mode === 'manual'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-200'
                  }`}
              >
                Manual
              </button>


              {/* 📢 Floating Event Message (Top-Right Corner) */}
              {visibleEvent && (
                <div
                  key={visibleEvent.message}
                  className="fixed top-4 right-16 z-50 px-2 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold shadow-lg animate-pulse transition-all duration-300"
                >
                  📢 {visibleEvent.message}
                </div>
              )}


              {/* Wi-Fi Status (desktop only) */}
              <div className="hidden sm:flex absolute right-4 items-center gap-1 px-2 py-1 rounded">

                {/* ✅ Status Section (Wi-Fi + Battery side-by-side) */}
                <div className="relative flex flex-col items-center px-3 py-1.5 rounded-full text-gray-700">

                  {/* 📢 Latest BMS Event Message (appears above battery row) */}
                  {bmsEvents.length > 0 && (
                    <div
                      key={bmsEvents[0].message}
                      className="absolute -top-10 right-0 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold shadow-md animate-pulse transition-all duration-300"
                    >
                      📢 {bmsEvents[0].message}
                    </div>
                  )}

                  {/* 🔋 Combined Status Row — Wi-Fi + Battery + AC */}
                  <div className="flex items-center gap-1">
                    {/* 📶 Wi-Fi Indicator */}
                    <div
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-full transition-all duration-300 ${wifiStatus === "alive"
                        ? "text-green-600"
                        : "text-red-600"
                        }`}
                    >
                      <IoWifiSharp className="text-lg" title="Wi-Fi Status" />
                    </div>

                    {/* 🔋 Battery Icon */}
                    <div className="flex items-center gap-1">
                      {getBatteryIcon()}
                    </div>

                    {/* ⚡ AC Power Status */}
                    {acPowerStatus === "ON" ? (
                      <IoFlash className="text-green-600 text-lg animate-pulse" title="AC ON" />
                    ) : (
                      <IoFlash className="text-red-600 text-lg" title="AC OFF" />
                    )}
                  </div>

                  {/* 🔄 Battery State (below icons) */}
                  <span className="text-sm font-medium mt-1">
                    {batteryState
                      ? batteryState.charAt(0).toUpperCase() + batteryState.slice(1)
                      : "Unknown"}
                  </span>
                </div>

              </div>
            </div>
          </div>
        </div>
        <button
          className="logOut ml-auto bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded flex me-4"
          onClick={() => {
            localStorage.clear();
            navigate("/");
          }}
        >
          LogOut
        </button>

        <div className="flex items-center gap-3">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select...</option>
            {optionsData.map((item) => (
              <option key={item.id} value={item.percentage}>
                {item.percentage}%
              </option>
            ))}
          </select>

          <button
            onClick={handleOptionSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Submit
          </button>
        </div>


        <div className="flex justify-between items-center py-2 rounded sm:mb-2 w-full">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2">
              {(mode === "auto" && autostatus) || (mode === "manual" && manualstatus) ? (
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-3 h-3 rounded-full ${mode === "auto"
                      ? getStatusColor(autostatus)
                      : mode === "manual"
                        ? getStatusColor(manualstatus)
                        : "bg-gray-400"
                      }`}
                  ></span>
                  <span className="text-sm font-medium text-gray-700">
                    {mode === "auto" ? autostatus : mode === "manual" ? manualstatus : ""}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          <span className="text-sm font-semibold text-gray-700">
            {alert || "No alerts"}
          </span>
        </div>

        {/* Auto Controls */}
        <div className="container mx-auto bg-white py-4 h-full">
          {/* Auto Mode Section */}
          {mode === 'auto' && (
            <div className="relative">
              {/* ✅ Abort button at top-right */}
              <div className="absolute top-0 right-0">
                <button
                  onClick={handleAbortAuto}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition-colors"
                >
                  Abort
                </button>
              </div>

              <div className="flex flex-col md:flex-row justify-center items-start gap-8">
                {/* Auto Controls */}
                <div className="flex flex-col md:flex-row w-full gap-6">
                  {/* LEFT SIDE */}
                  <div className="w-full md:w-1/3 flex flex-col gap-6">
                    {/* Feeding Schedule Form */}
                    <div className="bg-white px-2 py-4 rounded-xl shadow-md border border-blue-500 mt-12">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-1">
                          Feeding Schedule -
                          <span className="text-md text-gray-600"> Default Rates :  </span>
                          <span className="text-xs text-blue-600 bg-blue-100 border border-blue-300 px-1 py-0.5 rounded-md">
                            60 | 3000
                          </span>
                        </h3>
                      </div>

                      {/* Feed & Sprinkle Rate Inputs */}
                      <div className="flex flex-col sm:flex-row justify-center items-center gap-8 mt-4">
                        {/* Auto Feed Rate */}
                        <div>
                          <label className="flex flex-col items-start w-36 text-sm text-gray-600">
                            Feed Rate (g/min)
                            <input
                              type="text"
                              list="feedRates"
                              value={autoFeedRate}
                              onChange={(e) => setAutoFeedRate(e.target.value)}
                              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg text-center"
                              placeholder="Enter or select"
                            />
                            <datalist id="feedRates">
                              {[...Array(13)].map((_, i) => {
                                const value = 30 + i * 10;
                                return <option key={value} value={value} />;
                              })}
                            </datalist>
                          </label>
                        </div>

                        {/* Auto Sprinkle Rate */}
                        <div>
                          {/* <label className="block text-sm text-gray-600 mb-1 text-center">Sprinkle Rate (Auto)</label> */}
                          <label className="flex flex-col items-start w-36 text-sm text-gray-600">
                            Sprinkle Rate (ml/min)
                            <input
                              type="text"
                              list="sprinkleRates"
                              value={autoSprinkleRate}
                              onChange={(e) => setAutoSprinkleRate(e.target.value)}
                              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg text-center"
                              placeholder="Enter or select"
                            />
                            <datalist id="sprinkleRates">
                              {[...Array(4)].map((_, i) => {
                                const value = 1000 + i * 1000;
                                return <option key={value} value={value} />;
                              })}
                            </datalist>
                          </label>
                        </div>
                      </div>

                      {/* Time Slots */}
                      <div className="space-y-4 mt-6">
                        {schedule.map((slot, i) => (
                          <div key={i} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <div className="w-full sm:w-auto">
                              <label className="block text-sm text-gray-600 mb-1 text-center">Start Time</label>
                              <input
                                type="time"
                                value={slot.start}
                                onChange={e => {
                                  const updated = [...schedule];
                                  updated[i].start = e.target.value;
                                  setSchedule(updated);
                                }}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-center"
                              />
                            </div>
                            <div className="hidden sm:block text-gray-400 mt-6">→</div>
                            <div className="w-full sm:w-auto">
                              <label className="block text-sm text-gray-600 mb-1 text-center">End Time</label>
                              <input
                                type="time"
                                value={slot.end}
                                onChange={e => {
                                  const updated = [...schedule];
                                  updated[i].end = e.target.value;
                                  setSchedule(updated);
                                }}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-center"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add/Save Buttons */}
                      <div className="flex flex-col sm:flex-row justify-center gap-4 mt-6">
                        <button
                          onClick={handleSetSchedule}
                          className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                        >
                          Save Schedule
                        </button>
                      </div>
                    </div>

                    {/* 📜 Alert Log Below Form */}
                    <div className="bg-white p-4 rounded-xl shadow-md border border-blue-500 h-74">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">All Alerts Log</h3>
                      <ul className="text-sm text-gray-700 list-disc list-inside space-y-1 overflow-y-auto">
                        {combinedTableData && combinedTableData.length > 0 ? (
                          combinedTableData.map((alert, i) => {
                            const msg = alert.alert || alert.message || "";
                            const ts = alert.timestamp || "";

                            let icon = "⚪";
                            if (msg.toLowerCase().includes("aborted") || msg.toLowerCase().includes("stopped")) icon = "🔴";
                            else if (msg.toLowerCase().includes("invalid")) icon = "🟡";
                            else if (msg.toLowerCase().includes("ready")) icon = "🟢";

                            return (
                              <li key={i}>
                                <span className="font-medium">{icon}</span> {msg}{" "}
                                <span className="text-gray-500">({ts})</span>
                              </li>
                            );
                          })
                        ) : (
                          <li className="text-gray-400 italic">No recent alerts</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* RIGHT SIDE - Auto Log Table */}
                  <div className="w-full md:w-2/3">
                    <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">Auto Log Table</h3>
                    {autotabledata.length > 0 && (
                      <div className="mt-6 overflow-x-auto h-[600px]">
                        <table className="table-auto border-collapse border border-gray-400 w-full">
                          <thead>
                            <tr className="bg-gray-200">
                              <th className="border px-4 py-2">Start Date & Time</th>
                              <th className="border px-4 py-2">End Date & Time</th>
                              <th className="border px-4 py-2">Feed Rate</th>
                              <th className="border px-4 py-2">Sprinkle Rate</th>
                            </tr>
                          </thead>
                          <tbody>
                            {autotabledata.map((log, i) => (
                              <tr key={i}>
                                <td className="border px-4 py-2">{log.auto_start_time}</td>
                                <td className="border px-4 py-2">{log.auto_end_time}</td>
                                <td className="border px-4 py-2">{log.auto_feed_rate}</td>
                                <td className="border px-4 py-2 flex items-center justify-between gap-2">
                                  <span>{log.auto_sprinkle_rate}</span>
                                  <div
                                    className={`w-4 h-4 rounded-full ${log.auto_end_time === 'aborted' ? 'bg-red-500' : 'bg-green-500'}`}
                                    title={log.auto_end_time === 'aborted' ? 'Aborted' : 'Completed'}
                                  ></div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Manual Mode Section */}
          {mode === 'manual' && (
            <div className="relative">
              <div className="flex flex-col md:flex-row justify-center items-start gap-6">
                {/* Set Feeding Rates Card */}
                <div className="w-full md:w-1/3">
                  <div className="bg-white p-6 rounded-xl shadow-md border border-blue-500 mt-12">
                    <div className='flex justify-between items-center'>
                      <h3 className="text-xl font-semibold text-center text-gray-800">Set Feeding Rates</h3>
                    </div>

                    {/* Feed & Sprinkle Rate Inputs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                      {/* Feed Rate */}
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Feed Rate (g/min)</label>
                        <div className="relative">
                          <input
                            type="text"
                            list="feedRates"
                            value={manualFeedRate}
                            onChange={(e) => setManualFeedRate(e.target.value)}
                            className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg"
                            placeholder="Enter or select"
                          />
                          <datalist id="feedRates">
                            {[...Array(13)].map((_, i) => {
                              const value = 30 + i * 10;
                              return <option key={value} value={value} />;
                            })}
                          </datalist>
                        </div>
                      </div>

                      {/* Sprinkle Rate */}
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">Sprinkle Rate (ml/min)</label>
                        <div className="relative">
                          <input
                            type="text"
                            list="sprinkleRates"
                            value={manualSprinkleRate}
                            onFocus={(e) => e.target.showPicker?.()} // ✅ show dropdown on first click (Chrome/Edge)
                            onChange={(e) => {
                              const v = e.target.value;
                              const isAllowed =
                                v === "" ||
                                ALLOWED_RATES.includes(v) ||
                                ALLOWED_RATES.some((rate) => rate.startsWith(v));
                              if (isAllowed) setManualSprinkleRate(v);
                            }}
                            className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg"
                            placeholder="Enter or select rate" // ✅ clearer placeholder
                          />
                          <datalist id="sprinkleRates">
                            {[...Array(4)].map((_, i) => {
                              const value = (1000 + i * 1000).toString(); // ✅ values: 3000, 4000, 5000, 6000
                              return <option key={value} value={value} />;
                            })}
                          </datalist>
                          {/* <span className="absolute right-3 top-2.5 text-gray-400 text-sm">ml/min</span> */}
                        </div>
                      </div>
                    </div>

                    {/* Apply Button */}
                    <div className="flex justify-center">
                      <button
                        onClick={handleSetRates}
                        className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg mt-8"
                      >
                        Apply Rates
                      </button>
                    </div>

                    {/* Manual Control */}
                    <div className="space-y-4 mt-6">
                      <h3 className="text-xl font-semibold text-center text-gray-800">Manual Control</h3>
                      <div className="flex gap-4 justify-center">
                        <button
                          onClick={() => handleManualControl('start')}
                          className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                        >
                          Start
                        </button>
                        <button
                          onClick={() => handleManualControl('stop')}
                          className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                        >
                          Stop
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Alerts Log */}
                  <div className="bg-white p-4 rounded-xl shadow-md border border-blue-500 mt-6 h-60">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">All Alerts Log</h3>
                    <ul className="text-sm text-gray-700 list-disc list-inside space-y-1 h-52 overflow-y-auto">
                      {combinedTableData && combinedTableData.length > 0 ? (
                        combinedTableData.map((alert, i) => {
                          const msg = alert.alert || alert.message || "";
                          const ts = alert.timestamp || "";

                          let icon = "⚪";
                          if (msg.toLowerCase().includes("aborted") || msg.toLowerCase().includes("stopped")) icon = "🔴";
                          else if (msg.toLowerCase().includes("invalid")) icon = "🟡";
                          else if (msg.toLowerCase().includes("ready")) icon = "🟢";

                          return (
                            <li key={i}>
                              <span className="font-medium">{icon}</span> {msg}{" "}
                              <span className="text-gray-500">({ts})</span>
                            </li>
                          );
                        })
                      ) : (
                        <li className="text-gray-400 italic">No recent alerts</li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Manual Log Table */}
                <div className="w-full md:w-2/3">
                  <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">Manual Log Table</h3>
                  {manualTableData.length > 0 && (
                    <div className="mt-6 overflow-x-auto h-[600px]">
                      <table className="table-auto border-collapse border border-gray-400 w-full">
                        <thead>
                          <tr className="bg-gray-200">
                            <th className="border px-4 py-2">Start Date & Time</th>
                            <th className="border px-4 py-2">End Date & Time</th>
                            <th className="border px-4 py-2">Feed Rate</th>
                            <th className="border px-4 py-2">Sprinkle Rate</th>
                          </tr>
                        </thead>
                        <tbody>
                          {manualTableData.map((log, i) => (
                            <tr key={i}>
                              <td className="border px-4 py-2">{log.manual_start_time}</td>
                              <td className="border px-4 py-2">{log.manual_end_time}</td>
                              <td className="border px-4 py-2">{log.manual_feed_rate}</td>
                              <td className="border px-4 py-2">{log.manual_sprinkle_rate}</td>

                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutomaticFeederDashboard;