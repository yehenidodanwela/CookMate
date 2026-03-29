import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Device interface representing an IoT device in the system
 */
export interface Device {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
}

// Storage keys
const DEVICES_KEY = 'devices';
const ACTIVE_DEVICE_ID_KEY = 'activeDeviceId';

/**
 * Retrieves all devices from AsyncStorage
 * @returns Promise<Device[]> - Array of all stored devices
 */
export const getDevices = async (): Promise<Device[]> => {
  try {
    const devicesData = await AsyncStorage.getItem(DEVICES_KEY);
    if (devicesData) {
      return JSON.parse(devicesData);
    }
    return [];
  } catch (error) {
    console.error('Error retrieving devices:', error);
    return [];
  }
};

/**
 * Adds a new device to AsyncStorage
 * @param device - Device object to add
 */
export const addDevice = async (device: Device): Promise<void> => {
  try {
    const devices = await getDevices();
    devices.push(device);
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(devices));
  } catch (error) {
    console.error('Error adding device:', error);
    throw error;
  }
};

/**
 * Retrieves a specific device by ID
 * @param id - Device ID to search for
 * @returns Promise<Device | undefined> - Found device or undefined
 */
export const getDeviceById = async (id: string): Promise<Device | undefined> => {
  try {
    const devices = await getDevices();
    return devices.find(device => device.id === id);
  } catch (error) {
    console.error('Error retrieving device by ID:', error);
    return undefined;
  }
};

/**
 * Updates a device with new data
 * @param id - Device ID to update
 * @param updatedData - Partial device object with fields to update
 */
export const updateDevice = async (id: string, updatedData: Partial<Device>): Promise<void> => {
  try {
    const devices = await getDevices();
    const deviceIndex = devices.findIndex(device => device.id === id);
    if (deviceIndex !== -1) {
      devices[deviceIndex] = { ...devices[deviceIndex], ...updatedData };
      await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(devices));
    }
  } catch (error) {
    console.error('Error updating device:', error);
    throw error;
  }
};

/**
 * Deletes a device from AsyncStorage
 * @param id - Device ID to delete
 */
export const deleteDevice = async (id: string): Promise<void> => {
  try {
    const devices = await getDevices();
    const filteredDevices = devices.filter(device => device.id !== id);
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(filteredDevices));
  } catch (error) {
    console.error('Error deleting device:', error);
    throw error;
  }
};

/**
 * Sets a device as the active device
 * Ensures only one device is active at a time by deactivating others
 * @param id - Device ID to set as active
 */
export const setActiveDevice = async (id: string): Promise<void> => {
  try {
    // Get all devices
    const devices = await getDevices();
    
    // Deactivate all devices and activate the specified one
    const updatedDevices = devices.map(device => ({
      ...device,
      isActive: device.id === id,
    }));
    
    // Save updated devices
    await AsyncStorage.setItem(DEVICES_KEY, JSON.stringify(updatedDevices));
    
    // Store the active device ID
    await AsyncStorage.setItem(ACTIVE_DEVICE_ID_KEY, id);
  } catch (error) {
    console.error('Error setting active device:', error);
    throw error;
  }
};

/**
 * Retrieves the currently active device
 * @returns Promise<Device | null> - Active device or null if none is active
 */
export const getActiveDevice = async (): Promise<Device | null> => {
  try {
    const activeDeviceId = await AsyncStorage.getItem(ACTIVE_DEVICE_ID_KEY);
    if (!activeDeviceId) {
      return null;
    }
    const device = await getDeviceById(activeDeviceId);
    return device || null;
  } catch (error) {
    console.error('Error retrieving active device:', error);
    return null;
  }
};

/**
 * Clears the active device (disconnects without deleting the device)
 */
export const clearActiveDevice = async (): Promise<void> => {
  try {
    const activeDeviceId = await AsyncStorage.getItem(ACTIVE_DEVICE_ID_KEY);
    if (activeDeviceId) {
      // Deactivate the current active device
      await updateDevice(activeDeviceId, { isActive: false });
    }
    // Clear the active device ID
    await AsyncStorage.removeItem(ACTIVE_DEVICE_ID_KEY);
  } catch (error) {
    console.error('Error clearing active device:', error);
    throw error;
  }
};

/**
 * Generates a unique device ID
 * @returns string - Unique ID
 */
export const generateDeviceId = (): string => {
  return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
