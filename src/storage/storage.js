import AsyncStorage from "@react-native-async-storage/async-storage";
import { APP_CONFIG } from "../config/template";

const STORAGE_KEY = APP_CONFIG.storageKey;

export const getItems = async () => {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    const items = json ? JSON.parse(json) : [];
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("Storage: Error loading from AsyncStorage:", error);
    return [];
  }
};

export const saveItems = async (items) => {
  try {
    const dataToSave = JSON.stringify(items);
    await AsyncStorage.setItem(STORAGE_KEY, dataToSave);
  } catch (error) {
    console.error("Storage: Error saving to AsyncStorage:", error);
  }
};


