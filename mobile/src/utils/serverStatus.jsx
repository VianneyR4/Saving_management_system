import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import * as Network from 'expo-network';
import { API_URL } from '../config';

const checkServerStatus = async () => {
  const requestId = Math.random().toString(36).substring(2, 9);
  const timestamp = new Date().toISOString();
  
  try {
    console.log(`[${timestamp}] [${requestId}] [DEBUG] Checking server status at: ${API_URL}/api/health`);
    
    const startTime = Date.now();
    const response = await fetch(`${API_URL}/api/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'X-Request-ID': requestId
      }
    });
    const endTime = Date.now();
    
    const responseTime = endTime - startTime;
    const responseHeaders = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });
    
    console.log(`[${timestamp}] [${requestId}] [DEBUG] Response time: ${responseTime}ms`);
    console.log(`[${timestamp}] [${requestId}] [DEBUG] Response status: ${response.status} ${response.statusText}`);
    console.log(`[${timestamp}] [${requestId}] [DEBUG] Response headers:`, responseHeaders);
    
    const responseText = await response.text();
    console.log(`[${timestamp}] [${requestId}] [DEBUG] Raw response:`, responseText);
    
    if (!response.ok) {
      console.log(`[${timestamp}] [${requestId}] [ERROR] Server error response:`, {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
        body: responseText
      });
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    let data;
    try {
      data = JSON.parse(responseText);
      console.log(`[${timestamp}] [${requestId}] [DEBUG] Parsed response:`, data);
    } catch (parseError) {
      console.log(`[${timestamp}] [${requestId}] [ERROR] Failed to parse JSON:`, {
        error: parseError.message,
        responseText: responseText
      });
      throw new Error(`Invalid JSON response: ${parseError.message}`);
    }
    
    return data.status === 'ok';
    
  } catch (error) {
    const errorTime = new Date().toISOString();
    const errorDetails = {
      timestamp: errorTime,
      requestId,
      name: error.name,
      message: error.message,
      stack: error.stack,
      type: error.constructor.name,
      code: error.code,
      status: error.status,
      response: error.response ? {
        status: error.response.status,
        statusText: error.response.statusText,
        headers: error.response.headers,
        data: error.response.data
      } : undefined
    };
    
    console.log(`[${errorTime}] [${requestId}] [ERROR] Server check failed:`, errorDetails);
    return false;
  }
};

export const useServerStatus = (checkInterval = 30000) => {
  const [isServerUp, setIsServerUp] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const [lastCheck, setLastCheck] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);

  // Log network information
  const logNetworkInfo = async () => {
    try {
      const info = await Network.getNetworkStateAsync();
      console.log('[NETWORK] Network state:', {
        isConnected: info.isConnected,
        isInternetReachable: info.isInternetReachable,
        type: info.type,
        isWifiEnabled: info.isWifiEnabled,
      });
      setNetworkInfo(info);
      return info;
    } catch (error) {
      console.log('[NETWORK] Error getting network state:', error);
      return null;
    }
  };

  useEffect(() => {
    // Initial network check
    logNetworkInfo();
    
    const checkStatus = async () => {
      console.log(`[STATUS] Checking server status at ${new Date().toISOString()}`);
      setLastCheck(new Date().toISOString());
      
      // Check network first
      const networkState = await logNetworkInfo();
      
      if (!networkState?.isConnected) {
        console.log('[NETWORK] No network connection detected');
        setIsServerUp(false);
        if (!showAlert) {
          setShowAlert(true);
          Alert.alert(
            'No Internet Connection',
            'Please check your internet connection and try again.',
            [{ text: 'OK', onPress: () => setShowAlert(false) }]
          );
        }
        return;
      }
      
      const isUp = await checkServerStatus();
      setIsServerUp(isUp);
      
      if (!isUp && !showAlert) {
        console.log('[STATUS] Server is down!');
        setShowAlert(true);
        Alert.alert(
          'Server Unavailable',
          'The server is currently down. Please contact the server administrator.',
          [
            {
              text: 'OK',
              onPress: () => setShowAlert(false),
              style: 'cancel',
            },
          ],
          { cancelable: false }
        );
      } else if (isUp) {
        setShowAlert(false);
      }
    };

    // Initial check
    checkStatus();
    
    // Set up interval for periodic checks
    const intervalId = setInterval(checkStatus, checkInterval);
    
    // Clean up interval on unmount
    return () => clearInterval(intervalId);
  }, [checkInterval, showAlert]);

  return isServerUp;
};

export const withServerStatus = (WrappedComponent) => {
  return (props) => {
    useServerStatus();
    return <WrappedComponent {...props} />;
  };
};
