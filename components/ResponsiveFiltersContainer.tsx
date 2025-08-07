import { useState, useEffect } from "react";
import Filters from "./Filters";
import ResponsiveFilterDrawer from "./ui/ResponsiveFilterDrawer";
import { selectActiveUsers } from "@/store/websocketSlice";
import { useSelector } from "react-redux";

export default function ResponsiveFiltersContainer() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Get active collaborators
  const activeUsers = useSelector(selectActiveUsers);

  // Check if we're on mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const openDrawer = () => {
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };

  return (
    <>
      {/* Mobile Filter Button */}
      {isMobile && (
        <button
          onClick={openDrawer}
          className="fixed bottom-4 right-4 bg-white text-black p-3 rounded-full shadow-lg z-20 flex items-center justify-center"
          aria-label="Open filters"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5" 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" 
            />
          </svg>
          {/* Badge showing active collaborators */}
          {activeUsers.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
              {activeUsers.length}
            </span>
          )}
        </button>
      )}
      
      {/* Mobile Drawer */}
      <ResponsiveFilterDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
      />
      
      {/* Desktop Filters */}
      {!isMobile && (
        <div className="w-full md:w-1/4 h-full max-w-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium text-white">Filters</h2>
            {/* Show collaborators on desktop */}
            {activeUsers.length > 0 && (
              <div className="flex -space-x-2 overflow-hidden">
                {activeUsers.slice(0, 3).map(user => (
                  <div 
                    key={user.id}
                    className="relative inline-flex h-6 w-6 rounded-full border-2 border-gray-800 bg-gray-700 text-xs text-white items-center justify-center"
                    title={user.username}
                  >
                    {user.username.charAt(0).toUpperCase()}
                    <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-green-400 ring-1 ring-gray-800"></span>
                  </div>
                ))}
                {activeUsers.length > 3 && (
                  <div className="relative inline-flex h-6 w-6 rounded-full border-2 border-gray-800 bg-gray-700 text-xs text-white items-center justify-center">
                    +{activeUsers.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>
          <Filters />
        </div>
      )}
    </>
  );
}