import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

const checkServerStatus = async () => {
  try {
    await api.get('/api/health');
    return true;
  } catch (error) {
    console.error('Server is down:', error);
    return false;
  }
};

export const useServerStatus = (checkInterval = 30000) => {
  const [isServerUp, setIsServerUp] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      const isUp = await checkServerStatus();
      setIsServerUp(isUp);
      
      if (!isUp) {
        toast.error('Server is currently down. Please contact the server administrator.', {
          autoClose: false,
          closeOnClick: false,
          draggable: false,
        });
      } else {
        toast.dismiss();
      }
    };

    // Initial check
    checkStatus();
    
    // Set up interval for periodic checks
    const intervalId = setInterval(checkStatus, checkInterval);
    
    // Clean up interval on unmount
    return () => clearInterval(intervalId);
  }, [checkInterval]);

  return isServerUp;
};

export const ServerStatusIndicator = () => {
  const isServerUp = useServerStatus();
  
  if (isServerUp) return null;
  
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      backgroundColor: '#ff4d4f',
      color: 'white',
      padding: '10px 20px',
      borderRadius: '4px',
      zIndex: 9999,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
    }}>
      ⚠️ Server is currently down. Please contact the server administrator.
    </div>
  );
};
