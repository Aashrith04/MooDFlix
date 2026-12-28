import React from 'react';

const SkeletonSectionRow = () => {
  return (
    <div className="space-y-5 my-12">
      <div className="flex items-center gap-3 border-b border-[#eceff3]/10 pb-3">
        <div className="h-6 w-8 skeleton-pulse" />
        <div className="h-6 w-48 skeleton-pulse" />
      </div>

      <div className="flex gap-5 overflow-hidden py-2">
        {[...Array(4)].map((_, idx) => (
          <div
            key={idx}
            className="w-72 sm:w-80 shrink-0 bg-[#0b0d12]/80 border border-[#eceff3]/10 overflow-hidden flex flex-col h-[460px]"
          >
            <div className="w-full aspect-[2/3] skeleton-pulse" />
            <div className="p-5 space-y-3">
              <div className="h-4 w-3/4 skeleton-pulse" />
              <div className="h-3 w-1/2 skeleton-pulse" />
              <div className="h-9 w-full rounded-full skeleton-pulse mt-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkeletonSectionRow;
