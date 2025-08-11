/**
 * Types for various entities in the system
 */

export type EntityType = 'planet' | 'moon' | 'asteroid' | 'star';

// Base entity interface that all entity types inherit from
export interface Entity {
  id: string;
  name: string;
  color: string; // id reference to color
  size: string;  // id reference to size
  shape: string; // id reference to shape
  type: EntityType;
}

// Planet-specific properties
export interface Planet extends Entity {
  type: 'planet';
  moons?: number;
  habitable?: boolean;
}

// Moon-specific properties
export interface Moon extends Entity {
  type: 'moon';
  orbitsPlanet: string; // id of planet it orbits
  orbitalPeriod?: number; // in Earth days
}

// Asteroid-specific properties
export interface Asteroid extends Entity {
  type: 'asteroid';
  composition: string;
  dangerLevel?: number; // 0-10 scale
}

// Star-specific properties
export interface Star extends Entity {
  type: 'star';
  temperature: number; // in Kelvin
  planets?: number; // number of planets in system
}