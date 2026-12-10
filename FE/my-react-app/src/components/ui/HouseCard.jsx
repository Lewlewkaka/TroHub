import React from "react";
import { getHouseStats } from "../util/houseStats";
import HouseCardHeader from "./house/HouseCardHeader";
import HouseCardStats from "./house/HouseCardStats";
import HouseCardOccupancy from "./house/HouseCardOccupancy";
import HouseCardMeta from "./house/HouseCardMeta";
import HouseCardActions from "./house/HouseCardActions";

export default function HouseCard({ house, onEdit, onDelete, onViewRooms }) {
  const { empty, rate } = getHouseStats(house);

  return (
    <div className="group flex flex-col justify-between rounded-md border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:hover:">
      <div>
        <HouseCardHeader
          name={house.name}
          address={house.address}
          roomCount={house.roomCount}
        />
        <HouseCardStats
          roomCount={house.roomCount}
          occupiedRooms={house.occupiedRooms}
          empty={empty}
        />
        <HouseCardOccupancy rate={rate} />
        <HouseCardMeta
          createdAt={house.createdAt}
          updatedAt={house.updatedAt}
          monthlyRevenue={house.monthlyRevenue}
        />
      </div>

      <HouseCardActions
        house={house}
        onEdit={onEdit}
        onDelete={onDelete}
        onViewRooms={onViewRooms}
      />
    </div>
  );
}
