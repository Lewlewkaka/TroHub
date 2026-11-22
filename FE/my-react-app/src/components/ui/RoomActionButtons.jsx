import React, { useState } from "react";
import { getCurrentUser } from "../util/currentUser";
import LandlordRoomActions from "./roomActions/LandlordRoomActions";
import AdminRoomActions from "./roomActions/AdminRoomActions";
import GuestRoomActions from "./roomActions/GuestRoomActions";

export default function RoomActionButtons({
  user: propUser,
  room,
  onScrollToBooking,
  onStatusChange,
  onRoomUpdated,
}) {
  const currentUser = getCurrentUser(propUser);
  const role = currentUser?.role || "GUEST";

  const [currentStatus, setCurrentStatus] = useState(
    room?.status || "available",
  );

  const handleCycleStatus = () => {
    const nextStatus =
      currentStatus === "available"
        ? "occupied"
        : currentStatus === "occupied"
        ? "maintenance"
        : "available";
    setCurrentStatus(nextStatus);
    if (onStatusChange) onStatusChange(nextStatus);
  };

  const supportPhone = room?.supportPhone || "0355430074";

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-2">
      {role === "LANDLORD" && (
        <LandlordRoomActions
          room={room}
          currentStatus={currentStatus}
          onCycleStatus={handleCycleStatus}
          onRoomUpdated={onRoomUpdated}
        />
      )}

      {role === "SUPER_ADMIN" && (
        <AdminRoomActions room={room} supportPhone={supportPhone} />
      )}

      {role !== "LANDLORD" && role !== "SUPER_ADMIN" && (
        <GuestRoomActions
          supportPhone={supportPhone}
          onScrollToBooking={onScrollToBooking}
        />
      )}
    </div>
  );
}
