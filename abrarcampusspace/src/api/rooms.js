import { request } from "./client";
import { getToken } from "./auth";

const toRoom = (r) => ({
  id: r.code,
  dbId: r.id,
  name: r.name,
  category: r.category.code,
  categoryId: r.category.id,
  building: r.building.name,
  buildingId: r.building.id,
  floor: r.floor,
  capacity: r.capacity,
  facilities: r.facilities,
  description: r.description,
  photo: r.image_url,
  active: r.is_active,
});

export async function fetchCatalog() {
  const get = (path) => request(path, { token: getToken() });
  const [rooms, categories, buildings] = await Promise.all([
    get("/rooms"),
    get("/categories"),
    get("/buildings"),
  ]);
  return { rooms: rooms.map(toRoom), categories, buildings };
}

export const saveRoom = (room) =>
  request(room.dbId ? `/rooms/${room.dbId}` : "/rooms", {
    method: room.dbId ? "PUT" : "POST",
    token: getToken(),
    body: {
      code: room.id,
      name: room.name,
      category_id: room.categoryId,
      building_id: room.buildingId,
      floor: room.floor,
      capacity: room.capacity,
      facilities: room.facilities,
      description: room.description ?? null,
      image_url: room.photo ?? null,
      is_active: room.active,
    },
  });

export const deleteRoom = (dbId) =>
  request(`/rooms/${dbId}`, { method: "DELETE", token: getToken() });

export const saveMaster = (type, { id, ...body }) =>
  request(id ? `/${type}/${id}` : `/${type}`, {
    method: id ? "PUT" : "POST",
    token: getToken(),
    body,
  });

export const deleteMaster = (type, id) =>
  request(`/${type}/${id}`, { method: "DELETE", token: getToken() });
