import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-md animate-pulse border border-slate-100 flex flex-col h-full">
      {/* Image skeleton */}
      <div className="w-full h-48 bg-slate-200 relative">
        <div className="absolute top-4 left-4 w-16 h-6 bg-slate-300 rounded-full" />
        <div className="absolute top-4 right-4 w-8 h-8 bg-slate-300 rounded-full" />
      </div>
      
      {/* Content skeleton */}
      <div className="p-5 flex-1 flex flex-col space-y-4">
        {/* Date and time */}
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-slate-300 rounded" />
          <div className="w-24 h-4 bg-slate-200 rounded" />
          <div className="w-2 h-2 bg-slate-300 rounded-full" />
          <div className="w-12 h-4 bg-slate-200 rounded" />
        </div>
        
        {/* Title */}
        <div className="space-y-2">
          <div className="w-full h-6 bg-slate-300 rounded-lg" />
          <div className="w-2/3 h-6 bg-slate-300 rounded-lg" />
        </div>
        
        {/* Venue/Location */}
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-slate-300 rounded" />
          <div className="w-40 h-4 bg-slate-200 rounded" />
        </div>
        
        {/* Price and Action */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div className="space-y-1">
            <div className="w-10 h-3 bg-slate-200 rounded" />
            <div className="w-16 h-6 bg-slate-300 rounded" />
          </div>
          <div className="w-24 h-10 bg-slate-300 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export const FeaturedSkeleton: React.FC = () => {
  return (
    <div className="relative bg-slate-200 rounded-3xl overflow-hidden h-[400px] w-full animate-pulse flex flex-col justify-end p-8 md:p-12">
      <div className="space-y-4 max-w-2xl">
        <div className="w-24 h-6 bg-slate-300 rounded-full" />
        <div className="space-y-2">
          <div className="w-full h-10 bg-slate-300 rounded-xl" />
          <div className="w-3/4 h-10 bg-slate-300 rounded-xl" />
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
          <div className="w-32 h-5 bg-slate-300 rounded" />
          <div className="w-24 h-5 bg-slate-300 rounded" />
          <div className="w-40 h-5 bg-slate-300 rounded" />
        </div>
      </div>
    </div>
  );
};

export const DetailSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 animate-pulse">
      {/* Back Button skeleton */}
      <div className="w-36 h-12 bg-slate-200 rounded-2xl mb-6" />

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Banner Image */}
          <div className="w-full h-80 bg-slate-200 rounded-3xl" />
          
          {/* Content details block */}
          <div className="bg-white rounded-3xl p-8 space-y-6 border border-slate-100 shadow-sm">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="w-32 h-6 bg-slate-300 rounded" />
                <div className="space-y-2">
                  <div className="w-full h-4 bg-slate-200 rounded" />
                  <div className="w-full h-4 bg-slate-200 rounded" />
                  <div className="w-2/3 h-4 bg-slate-200 rounded" />
                </div>
              </div>
              <div className="space-y-4">
                <div className="w-20 h-6 bg-slate-300 rounded" />
                <div className="space-y-2">
                  <div className="w-full h-4 bg-slate-200 rounded" />
                  <div className="w-5/6 h-4 bg-slate-200 rounded" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
            <div className="space-y-3">
              <div className="w-3/4 h-8 bg-slate-300 rounded-lg" />
              <div className="w-1/2 h-5 bg-slate-200 rounded" />
            </div>
            
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="w-24 h-4 bg-slate-200 rounded" />
              <div className="w-36 h-10 bg-slate-300 rounded-xl" />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="flex justify-between">
                <div className="w-20 h-4 bg-slate-200 rounded" />
                <div className="w-12 h-4 bg-slate-200 rounded" />
              </div>
              <div className="flex justify-between pt-2">
                <div className="w-16 h-5 bg-slate-300 rounded" />
                <div className="w-16 h-5 bg-slate-300 rounded" />
              </div>
            </div>

            <div className="w-full h-14 bg-slate-300 rounded-2xl mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
