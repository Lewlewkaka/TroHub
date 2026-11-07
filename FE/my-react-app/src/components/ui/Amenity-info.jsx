import React from "react";
import { HelpCircle } from "lucide-react";
import { AMENITY_ICONS } from "../icon/Icon_lib";
import DepositCard from "./Deposit_card";
import ReviewBlock from "./Review_Block";

export default function RoomAmenities({ amenities, moveInCost, reviews }) {
  const hasAmenities = amenities && amenities.length > 0;
  const hasMoveInCost = Boolean(moveInCost);
  const hasReviews = reviews && reviews.length > 0;

  if (!hasAmenities && !hasMoveInCost && !hasReviews) return null;

  return (
    <div className="mb-8">
      {hasAmenities && (
        <>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
            Tiện nghi hiện có
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
            {amenities.map((item) => {
              const IconComponent = AMENITY_ICONS[item.iconName] || HelpCircle;

              return (
                <div
                  key={item.id || item.name}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 cursor-pointer">
                    <IconComponent className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {hasMoveInCost && (
        <>
          {hasAmenities && (
            <div className="my-8 border-t border-slate-100 dark:border-neutral-800" />
          )}
          <DepositCard money={moveInCost} />
        </>
      )}

      {(hasAmenities || hasMoveInCost) && (
        <div className="my-8 border-t border-slate-100 dark:border-neutral-800" />
      )}
      <ReviewBlock reviews={reviews || []} />
    </div>
  );
}
