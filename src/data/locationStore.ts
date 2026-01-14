import { Location } from "../types";

let locations: Location[] = [];
let nextId = 1;

// Add a new location
export function addLocation(name: string, latitude: number, longitude: number): Location {
  const entry: Location = {
    id: nextId++,
    name,
    latitude,
    longitude,
    createdAt: new Date().toISOString(),
    updatedAt: undefined
  };
  locations.push(entry);
  return entry;
}

// Get all locations
export function getAllLocations(): Location[] {
  return locations;
}

// Get location by ID
export function getLocationById(id: number): Location | null {
  return locations.find((loc) => loc.id === id) || null;
}

// Update a location
export function updateLocation(id: number, name: string, latitude: number, longitude: number): Location | null {
  const index = locations.findIndex((loc) => loc.id === id);
  if (index === -1) return null;

  const updated: Location = {
    ...locations[index],
    name,
    latitude,
    longitude,
    updatedAt: new Date().toISOString()
  };

  locations[index] = updated;
  return updated;
}

// Delete a location
export function deleteLocation(id: number): Location | null {
  const index = locations.findIndex((loc) => loc.id === id);
  if (index === -1) return null;

  const [removed] = locations.splice(index, 1);
  return removed;
}
