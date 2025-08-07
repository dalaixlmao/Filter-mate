export type EntityType = 'planet' | 'moon' | 'asteroid';

export interface EntityBase {
  id: string;
  name: string;
  color: string;
  size: string;
  shape: string;
  type: EntityType;
}

export interface Planet extends EntityBase {
  type: 'planet';
}

export interface Moon extends EntityBase {
  type: 'moon';
  orbitsPlanet: string; // ID of the planet it orbits
}

export interface Asteroid extends EntityBase {
  type: 'asteroid';
  composition: string; // Rock, metal, etc.
}

export type Entity = Planet | Moon | Asteroid;