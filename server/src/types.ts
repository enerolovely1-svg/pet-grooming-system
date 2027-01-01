import type { RowDataPacket } from "mysql2";

export interface Owner extends RowDataPacket {
  owner_id: number;
  name: string;
  phone: string;
}

export interface ErrorResponse {
  message: string;
  errors?: Record<string, string>;
}
export interface Pet extends RowDataPacket {
  pet_id: number;
  owner_id: number;
  name: string;
  species: string;
  breed: string;
}