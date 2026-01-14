// src/types/locationTypes.ts

export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  createdAt: string;
  updatedAt?: string; // optional if you track updates
}
