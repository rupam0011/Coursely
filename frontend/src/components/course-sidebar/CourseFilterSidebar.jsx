import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function CourseFilterSidebar({ 
  categories, 
  selectedCategory, 
  selectedSpecializations, 
  setSelectedSpecializations,
  selectedPrices,
  setSelectedPrices,
  selectedRating,
  setSelectedRating
}) {
  const [openSections, setOpenSections] = useState({
    ratings: true,
    price: true,
    specialization: true,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // --- DYNAMIC SPECIALIZATIONS ---
  // If "All" is selected, show all specializations. 
  // If a specific category is selected, ONLY show that category's specializations.
  let displaySpecializations = [];
  if (categories) {
    if (selectedCategory !== "All") {
      const activeCatData = categories.find(c => c.name === selectedCategory);
      displaySpecializations = activeCatData?.specializations || [];
    } else {
      displaySpecializations = categories.flatMap(cat => cat.specializations || []);
    }
  }

  // --- HANDLERS ---
  const handleSpecializationToggle = (spec) => {
    setSelectedSpecializations(prev => 
      prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]
    );
  };

  const handlePriceToggle = (priceType) => {
    setSelectedPrices(prev => 
      prev.includes(priceType) ? prev.filter(p => p !== priceType) : [...prev, priceType]
    );
  };

  return (
    <div className="w-full pr-4">
      
      {/* Ratings Section */}
      <div className="border-b border-gray-200 py-4">
        <button onClick={() => toggleSection('ratings')} className="flex justify-between items-center w-full font-bold text-lg text-gray-800 mb-3">
          Ratings {openSections.ratings ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
        {openSections.ratings && (
          <div className="space-y-3">
            {[4.5, 4.0, 3.5, 3.0].map((rating) => (
              <label key={rating} className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="radio" 
                  name="rating" 
                  checked={selectedRating === rating}
                  onChange={() => setSelectedRating(rating)}
                  className="w-4 h-4 accent-[#7F56D9] cursor-pointer" 
                />
                <span className="flex items-center text-sm text-gray-700 group-hover:text-[#7F56D9]">
                  <span className="text-yellow-400 mr-1">★★★★★</span> {rating} & up
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Section (NEW) */}
      <div className="border-b border-gray-200 py-4">
        <button onClick={() => toggleSection('price')} className="flex justify-between items-center w-full font-bold text-lg text-gray-800 mb-3">
          Price {openSections.price ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
        {openSections.price && (
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={selectedPrices.includes('paid')}
                onChange={() => handlePriceToggle('paid')}
                className="w-4 h-4 rounded border-gray-300 text-[#7F56D9] focus:ring-[#7F56D9] cursor-pointer" 
              />
              <span className="text-sm text-gray-700 group-hover:text-[#7F56D9]">Paid</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={selectedPrices.includes('free')}
                onChange={() => handlePriceToggle('free')}
                className="w-4 h-4 rounded border-gray-300 text-[#7F56D9] focus:ring-[#7F56D9] cursor-pointer" 
              />
              <span className="text-sm text-gray-700 group-hover:text-[#7F56D9]">Free</span>
            </label>
          </div>
        )}
      </div>

      {/* Specialization Section */}
      <div className="border-b border-gray-200 py-4">
        <button onClick={() => toggleSection('specialization')} className="flex justify-between items-center w-full font-bold text-lg text-gray-800 mb-3">
          Topic {openSections.specialization ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
        {openSections.specialization && (
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {displaySpecializations.length > 0 ? (
              displaySpecializations.map((spec, index) => (
                <label key={index} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedSpecializations.includes(spec)}
                    onChange={() => handleSpecializationToggle(spec)}
                    className="w-4 h-4 rounded border-gray-300 text-[#7F56D9] focus:ring-[#7F56D9] cursor-pointer" 
                  />
                  <span className="text-sm text-gray-700 group-hover:text-[#7F56D9] truncate">{spec}</span>
                </label>
              ))
            ) : (
              <p className="text-sm text-gray-500">No topics available.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}