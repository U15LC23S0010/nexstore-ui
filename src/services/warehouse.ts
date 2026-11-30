import api from "./api";

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
}

export interface Location {
  id: number;
  code: string;
  row: number;
  column: number;
  is_transfer_point: boolean;
  occupied: boolean;
  pallet: Pallet | null;
}

export const getLocations = async (): Promise<Location[]> => {
  const response = await api.get("/warehouse/locations/");
  return response.data;
};

export interface LoadPalletData {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  destination: string;
}

export const loadPallet = async (data: LoadPalletData) => {
  const response = await api.post("/warehouse/pallets/load/", data);
  return response.data;
};

export const unloadPallet = async (palletId: number) => {
  const response = await api.post(
    `/warehouse/pallets/${palletId}/unload/`
  );

  return response.data;
};