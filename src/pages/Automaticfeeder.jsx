// automatic feeder dashbaord (auto / mannual mode):

import React, { useContext, useState, useEffect, useRef } from 'react';
import { MqttContext } from '../mqttstore/MqttContext.jsx';
import axios from 'axios';
import { IoWifiSharp } from 'react-icons/io5';
const apiUrl = import.meta.env.VITE_API_URL;

const AutomaticFeederDashboard = () => {
  const { publishMessage, receivedAutoData, lastMessages, receivedWifiStatus, client, isConnected, alertMessage } = useContext(MqttContext);

  // ⬇ replace your old useState line for mode with this one
  const [mode, setMode] = useState(() =>
    localStorage.getItem('feeder_mode') || 'auto'
  );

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
  const [alertmessage, setAlertMessage] = useState("");
  const DEFAULT_FEED_RATE = "120";
  const DEFAULT_SPRINKLE_RATE = "60";
  const [lastKnownFeedRate, setLastKnownFeedRate] = useState(DEFAULT_FEED_RATE);
  const [lastKnownSprinkleRate, setLastKnownSprinkleRate] = useState(DEFAULT_SPRINKLE_RATE);
  const [activeAutoSchedules, setActiveAutoSchedules] = useState([]);
  const [autostatus, setAutoStatus] = useState("unknown")

  const [autotabledata, setAutoTableData] = useState([]);
  const [refreshLogs, setRefreshLogs] = useState(true);

  const [manualTableData, setManualTableData] = useState([]);
  const [refreshManualLogs, setRefreshManualLogs] = useState(true);

  const ALLOWED_RATES = ["1000", "2000", "3000", "4000"];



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
        console.log("Cycle Status:", message);
      } else if (topic === "auto_feeder/BFL_FdtryA001/system/alert") {
        console.log("🚨 Alert:", message);
        setAlertMessage(message);
      } else if (topic === "auto_feeder/BFL_FdtryA001/auto/status") {
        console.log(message);
        setAutoStatus(message);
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


  useEffect(() => {
    if (receivedAutoData && receivedAutoData.feedRate && receivedAutoData.sprinkleRate) {
      setAutoFeedRate(receivedAutoData.feedRate);
      setAutoSprinkleRate(receivedAutoData.sprinkleRate);
    }
  }, [receivedAutoData]);

  const handleSetMode = (newMode) => {
    const now = new Date();

    // 🚫 Block switching to manual if any auto schedule is still running
    if (newMode === "manual") {
      const isAutoCycleRunning = activeAutoSchedules.some(s => {
        if (!s.start || !s.end) return false;

        const [startH, startM] = s.start.split(':').map(Number);
        const [endH, endM] = s.end.split(':').map(Number);

        const startTime = new Date(now);
        const endTime = new Date(now);

        startTime.setHours(startH, startM, 0, 0);
        endTime.setHours(endH, endM, 0, 0);

        // Handle overnight schedule (e.g., 22:00 to 01:00)
        if (endTime <= startTime) {
          if (now >= startTime) {
            endTime.setDate(endTime.getDate() + 1); // crosses midnight
          } else {
            startTime.setDate(startTime.getDate() - 1);
          }
        }
        return now >= startTime && now < endTime;
      });

      if (isAutoCycleRunning) {
        alert(alertmessage);
        return;
      }
    }

    // 🚫 Block switching to auto if a manual cycle is still running (no stop time yet)
    if (newMode === "auto") {
      const lastManual = manualLog[manualLog.length - 1];
      if (lastManual && !lastManual.manual_end_time) {
        alert(alertmessage);
        return;
      }
    }

    // ✅ Safe to switch
    setMode(newMode);
    localStorage.setItem('feeder_mode', newMode)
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

  const handleSetSchedule = () => {
    const usedFeedRate =
      autoFeedRate.trim() !== "" ? autoFeedRate : lastKnownFeedRate || DEFAULT_FEED_RATE;

    const usedSprinkleRate =
      autoSprinkleRate.trim() !== "" ? autoSprinkleRate : lastKnownSprinkleRate || DEFAULT_SPRINKLE_RATE;

    const enrichedSchedule = schedule.map(s => {
      const [startH, startM] = s.start.split(':').map(Number);
      const [endH, endM] = s.end.split(':').map(Number);

      const now = new Date();
      const startTime = new Date(now);
      const endTime = new Date(now);

      startTime.setHours(startH, startM, 0);
      endTime.setHours(endH, endM, 0);

      let duration = (endTime - startTime) / (1000 * 60);
      if (duration < 0) duration += 24 * 60;

      return {
        ...s,
        duration: Math.round(duration)
      };
    });

    // 🟢 Publish each schedule entry
    enrichedSchedule.forEach(s => {
      const message = `${s.start},${s.duration},${usedFeedRate},${usedSprinkleRate}`;
      publishMessage("auto_feeder/BFL_FdtryA001/schedule", message);
    });

    // 🟢 Log and persist
    const logs = enrichedSchedule.map(s => ({
      auto_start_time: s.start,
      auto_end_time: s.end,
      auto_feed_rate: usedFeedRate,
      auto_sprinkle_rate: usedSprinkleRate,
      auto_duration: s.duration
    }));

    setAutoLog(prev => [...prev, ...logs]);
    setActiveAutoSchedules(enrichedSchedule);

    const timeFieldsFilled = schedule.every(s => s.start && s.end);
    if (timeFieldsFilled) {
      setShouldSubmitAutoLog(true);
    }
  };


  useEffect(() => {
    if (!shouldSubmitAutoLog) return;

    const allValid = autoLog.every(log =>
      log.auto_start_time &&
      log.auto_end_time &&
      log.auto_feed_rate !== null &&
      log.auto_sprinkle_rate !== null
    );

    if (autoLog.length > 0 && allValid) {
      axios.post(`${apiUrl}/auto_feeder_post/`, autoLog)
        .then((res) => {
          console.log("✅ Auto log sent successfully:", res.data);
          setShouldSubmitAutoLog(false); // Reset flag
        })
        .catch((err) => {
          console.error("❌ Auto log error:", err);
          setShouldSubmitAutoLog(false); // Reset on failure too
        });
    }
  }, [shouldSubmitAutoLog, autoLog]);

  // get api
  useEffect(() => {
    const tabledataone = async () => {
      try {
        const response = await axios.get(`${apiUrl}/auto_feeder_get`);
        console.log("fristTable:", response.data)
        setAutoTableData(response.data);
      } catch (err) {
        console.error("error fatch logs", err)
      }
    }
    tabledataone();

    const intervalId = setInterval(() => {
      tabledataone();
    }, 1000);
    return () => clearInterval(intervalId);
  }, []);

  // mannual part logic

  const handleManualControl = async (cmd) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

    // Publish the raw cmd value ("start" or "stop") directly to MQTT
    publishMessage('auto_feeder/BFL_FdtryA001/manual/control', cmd);

    if (cmd === 'start') {
      const entry = {
        manual_start_time: timestamp,
        manual_end_time: '',
        manual_feed_rate: manualFeedRate || 0,
        manual_sprinkle_rate: manualSprinkleRate || 0,
      };
      setManualLog(prev => [...prev, entry]);
    } else if (cmd === 'stop') {
      setManualLog(prev => {
        const updated = [...prev];
        const lastEntry = updated[updated.length - 1];

        if (lastEntry && !lastEntry.manual_end_time) {
          lastEntry.manual_end_time = timestamp;
        }
        return updated;
      });
    }
  };

  // ✅ Automatically send manualLog to backend
  useEffect(() => {
    const lastEntry = manualLog[manualLog.length - 1];
    if (lastEntry && lastEntry.manual_end_time) {
      axios.post(`${apiUrl}/manual_feeder_post/`, manualLog)
        .then((res) => {
          console.log("✅ Manual log sent successfully:", res.data);
        })
        .catch((err) => {
          console.error("❌ Manual log error:", err);
        });
    }
  }, [manualLog]);


  useEffect(() => {
    const mannualTable = async () => {
      try {

        const manualres = await axios.get(`${apiUrl}/manual_feeder_get`)
        console.log("mannualTable", manualres.data)
        setManualTableData(manualres.data);
      } catch (err) {
        console.error("mannual error", err)
      }
    }
    mannualTable()

    const intervalId = setInterval(() => {
      mannualTable();
    }, 1000)

    return () => clearInterval(intervalId);
  }, [])



  const handleSetRates = () => {
    const message = `${manualFeedRate},${manualSprinkleRate}`;
    publishMessage('auto_feeder/BFL_FdtryA001/manual/set_rates', message);
  };




  return (
    <div className="flex flex-col h-full px-10">
      {/* Connection Status Panel */}
      <div className="flex items-center gap-4 mb-4">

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
            <div className="flex items-center gap-1 bg-gray-300 px-2 py-1 rounded shadow">
              <span
                className={`w-3 h-3 rounded-full ${cycleStatus === "complete"
                  ? "bg-green-600"
                  : cycleStatus === "incomplete"
                    ? "bg-red-600"
                    : "bg-yellow-500"
                  }`}
                title={`Cycle Status: ${cycleStatus}`}
              />
              <span className="text-sm font-semibold text-gray-700 capitalize">{cycleStatus}</span>
            </div>

            {/* Wi-Fi Status (mobile right side) */}
            <div className="flex items-center gap-1 bg-gray-300 px-2 py-1 rounded shadow sm:hidden">
              <IoWifiSharp
                className={`w-5 h-5 ${wifiStatus === "alive" ? "text-green-600" : "text-red-600"}`}
              />
              <span className="text-sm font-semibold text-gray-700">{wifiStatus}</span>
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


            </div>



            {/* Wi-Fi Status (desktop only) */}
            <div className="hidden sm:flex absolute right-4 items-center gap-1 bg-gray-300 px-2 py-1 rounded shadow">
              <IoWifiSharp
                className={`w-5 h-5 ${wifiStatus === "alive" ? "text-green-600" : "text-red-600"}`}
              />
              <span className="text-sm font-semibold text-gray-700">{wifiStatus}</span>
            </div>
          </div>
        </div>

        {/* <div className="mt-2 bg-gray-100 px-3 py-2 rounded shadow w-fit">
              <span className="font-semibold text-gray-700">Auto Status: {autostatus}</span>
            </div> */}


        <div className="flex items-center gap-1 bg-gray-300 px-2 py-1 rounded shadow sm:mb-2 w-fit">
          <span className="w-3 h-3 rounded-full bg-gray-500" />
          <span className="text-sm font-semibold text-gray-700">Auto Status: {autostatus}</span>
        </div>

        {/* Auto Controls */}
        <div className="container mx-auto px-4 bg-white py-10 h-full">
          {/* Auto Mode Section */}
          {mode === 'auto' && (
            <div className="flex flex-col md:flex-row justify-center items-start gap-8">
              {/* Auto Controls */}
              <div className="bg-white p-6 rounded-xl shadow-md w-full md:w-1/3 border border-blue-500 space-y-6 mt-10">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold text-gray-800">Feeding Schedule</h3>
                  <button className='className="text-sm bg-red-500 hover:bg-red-600 text-white px-2 py-0.5 rounded-sm'
                    onClick={() => publishMessage('auto_feeder/BFL_FdtryA001/mode/switch', '100,60')}>
                    Reset To Default
                  </button>
                </div>

                {/* Feed & Sprinkle Rate Inputs */}
                <div className="flex flex-col sm:flex-row justify-center items-center gap-8">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1 text-center">Feed Rate</label>
                    <input
                      type="number"
                      value={autoFeedRate}
                      onChange={(e) => setAutoFeedRate(e.target.value)}
                      className="w-36 px-4 py-2 border border-gray-300 rounded-lg text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1 text-center">Sprinkle Rate</label>
                    <input
                      type="number"
                      value={autoSprinkleRate}
                      onChange={(e) => setAutoSprinkleRate(e.target.value)}
                      className="w-36 px-4 py-2 border border-gray-300 rounded-lg text-center"
                    />
                  </div>
                </div>

                {/* Time Slots */}
                <div className="space-y-4">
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
                <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                  <button
                    onClick={() => setSchedule([...schedule, { start: '', end: '' }])}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    Add Time Slot
                  </button>
                  <button
                    onClick={handleSetSchedule}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                  >
                    Save Schedule
                  </button>
                </div>
              </div>

              {/* Auto Log Table */}
              <div className="w-full md:w-2/3">
                <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">Auto Log Table</h3>
                {autotabledata.length > 0 && (
                  <div className="mt-6 overflow-x-auto max-h-96">
                    <table className="table-auto border-collapse border border-gray-400 w-full">
                      <thead>
                        <tr className="bg-gray-200">
                          <th className="border px-4 py-2">Start Time</th>
                          <th className="border px-4 py-2">End Time</th>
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
                            <td className="border px-4 py-2">{log.auto_sprinkle_rate}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}


          {/* Manual Mode Section */}
          {mode === 'manual' && (
            <div className="flex flex-col md:flex-row justify-center items-start gap-8">
              {/* Manual Controls */}
              <div className="bg-white p-6 rounded-xl shadow-md w-full md:w-1/3 border border-blue-500 space-y-6 mt-10">
                <h3 className="text-xl font-semibold text-center text-gray-800">Set Feeding Rates</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Feed Rate (g/min)</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={manualFeedRate}
                        onChange={e => setManualFeedRate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      />
                      <span className="absolute right-3 top-2.5 text-gray-400 text-sm">g/min</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Sprinkle Rate (ml/min)</label>
                    <div className="relative">
                      <input
                        type="number"
                        list="sprinkleRates"
                        value={manualSprinkleRate}
                        onChange={e => {
                          const v = e.target.value;

                          // allow:  (1) empty string,                     -> clearing the field
                          //         (2) full allowed value,               -> 1000 / 2000 / 3000 / 4000
                          //         (3) any prefix of an allowed value    -> "1", "10", "100", etc.
                          const isAllowed =
                            v === "" ||
                            ALLOWED_RATES.includes(v) ||
                            ALLOWED_RATES.some(rate => rate.startsWith(v));

                          if (isAllowed) {
                            setManualSprinkleRate(v);          // let the user keep typing
                          }
                        }}
                        className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-lg"
                      />


                      <datalist id="sprinkleRates">
                        <option value="1000" />
                        <option value="2000" />
                        <option value="3000" />
                        <option value="4000" />
                      </datalist>


                      <span className="absolute right-3 top-2.5 text-gray-400 text-sm">ml/min</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSetRates}
                  className="w-full px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg mt-4"
                >
                  Apply Rates
                </button>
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

              {/* Manual Log Table */}
              <div className="w-full md:w-2/3">
                <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">Mannual Log Table</h3>
                {manualTableData.length > 0 && (
                  <div className="mt-6 overflow-x-auto max-h-96">
                    <table className="table-auto border-collapse border border-gray-400 w-full">
                      <thead>
                        <tr className="bg-gray-200">
                          <th className="border px-4 py-2">Start Time</th>
                          <th className="border px-4 py-2">End Time</th>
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
          )}
        </div>
      </div>
    </div>
  );
};

export default AutomaticFeederDashboard;