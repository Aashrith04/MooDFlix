import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="bg-[#0b0d12]/80 border border-[#eceff3]/10 overflow-hidden flex flex-col h-full">
      <div className="w-full aspect-[2/3] skeleton-pulse" />
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 w-3/4 skeleton-pulse" />
          <div className="h-5 w-10 skeleton-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-4 w-14 skeleton-pulse" />
          <div className="h-4 w-14 skeleton-pulse" />
        </div>
        <div className="space-y-2 my-2">
          <div className="h-3 w-full skeleton-pulse" />
          <div className="h-3 w-5/6 skeleton-pulse" />
        </div>
        <div className="mt-auto pt-3 border-t border-[#eceff3]/10">
          <div className="h-9 w-full rounded-full skeleton-pulse" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
