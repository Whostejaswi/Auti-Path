import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { backend } from '../backend';
import { isCompleteMap } from './isCompleteMap';

const MAP_KEY = 'autipath_map';
const MapContext = createContext<any>(null);

async function readSavedMap() {
  const text = await AsyncStorage.getItem(MAP_KEY);
  const saved = text ? JSON.parse(text) : null;
  return isCompleteMap(saved) ? saved : null;
}

export function MapProvider({ children }: { children: React.ReactNode }) {
  const [map, setMap] = useState<any>(null);

  useEffect(() => {
    let fresh = false;

    // The saved copy first, so the app works offline
    readSavedMap()
      .then(saved => {
        if (saved && !fresh) setMap(saved);
      })
      .catch(console.warn);

    backend
      .loadMap()
      .then(async loaded => {
        if (!isCompleteMap(loaded)) return;
        fresh = true;
        setMap(loaded);
        await AsyncStorage.setItem(MAP_KEY, JSON.stringify(loaded));
      })
      .catch(console.warn);
  }, []);

  return <MapContext.Provider value={map}>{children}</MapContext.Provider>;
}

// null until the map has loaded at least once
export function useMap() {
  return useContext(MapContext);
}
