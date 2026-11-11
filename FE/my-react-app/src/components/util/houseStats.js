export const getHouseStats = (house) => {
  const roomCount = house.roomCount || 0;
  const occupied = house.occupiedRooms || 0;
  const maintenance = house.maintenanceRooms || 0;
  const empty = Math.max(0, roomCount - occupied - maintenance);
  const rate = roomCount ? Math.round((occupied / roomCount) * 100) : 0;
  return { empty, rate };
};
