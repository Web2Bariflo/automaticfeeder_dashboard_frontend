import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useMqtt } from '../mqttstore/MqttContext';

const LogIn = () => {
  const [loginData, setLoginData] = useState({
    identifier: '',
    password: ''
  });

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [forgotError, setForgotError] = useState('');

  const apiUrl = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const { storeDataInLS } = useMqtt();

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  const handleForm = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${apiUrl}/login/`, {
        identifier: loginData.identifier,
        password: loginData.password
      });

      if (response.status === 200) {
        storeDataInLS(response.data);
        setLoginData({
          identifier: "",
          password: ""
        });
        navigate('/feeder', { replace: true });
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (!email) {
      setForgotError('Please enter your email.');
      return;
    }
    try {
      await axios.post(`${apiUrl}/forgot_password/`, { email });
      setEmailSent(true);
    } catch (err) {
      const backendMessage = err?.response?.data?.error;
      setForgotError(backendMessage || 'Failed to send reset link.');
      console.error('Forgot password error:', err);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
<<<<<<< HEAD
          {showForgotPassword ? 'Reset Password for Automatic Feeder' : 'Login to Automatic Feeder'}
=======
          {showForgotPassword ? 'Reset Password' : 'Login'}
>>>>>>> 1178d4e (updated code)
        </h2>

        {!showForgotPassword ? (
          <>
            <form className="space-y-4" onSubmit={handleForm}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email / Username</label>
                <input
                  name="identifier"
                  type="text"
                  required
                  value={loginData.identifier}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  name="password"
                  type="password"
                  required
                  value={loginData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Sign In
              </button>
            </form>

            <div className="text-center mt-3">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(true);
                  setEmail('');
                  setEmailSent(false);
                  setForgotError('');
                }}
                className="text-sm text-blue-600 hover:underline"
              >
<<<<<<< HEAD
                Forgot Password?
=======
                Forgot password?
>>>>>>> 1178d4e (updated code)
              </button>
            </div>
          </>
        ) : (
          <form className="space-y-4" onSubmit={handleForgotSubmit}>
            {!emailSent ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Enter your email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="you@example.com"
                  />
                </div>
                {forgotError && <p className="text-sm text-red-600 text-center">{forgotError}</p>}
                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Send Reset Link
                </button>
              </>
            ) : (
              <p className="text-green-600 text-center font-medium">
                ✅ Reset link sent to <strong>{email}</strong>
              </p>
            )}

            <div className="text-center mt-3">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPassword(false);
                  setEmail('');
                  setEmailSent(false);
                  setForgotError('');
                }}
                className="text-sm text-blue-600 hover:underline"
              >
<<<<<<< HEAD
                Back to Login
=======
                Back to login
>>>>>>> 1178d4e (updated code)
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LogIn;
