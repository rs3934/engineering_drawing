import React from 'react';
import { UploadCloud } from 'lucide-react';

export const EmptyState: React.FC = () => (
  <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 border-2 border-dashed border-slate-700 rounded-xl bg-slate-800/20">
    <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 ring-1 ring-slate-600">
      <UploadCloud className="w-8 h-8 text-slate-400" />
    </div>
    <h3 className="text-lg font-medium text-slate-200 mb-2">No Analysis Yet</h3>
    <p className="text-center max-w-sm">
      Upload an engineering drawing, blueprint, or schematic on the left to generate a professional review.
    </p>
  </div>
);