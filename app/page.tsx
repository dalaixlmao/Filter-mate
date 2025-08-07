"use client";
import Alert from "@/components/Alert";
import { RootState } from "@/store/store";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { setPlanets } from "@/store/slice";
import LowerHalf from "@/components/LowerHalf";
import { useEffect, useState } from "react";
import axios from "axios";
import Loader from "@/components/Loader";
import MoveFilter from "@/components/ExportFilter";
import EnhancedSearchBar from "@/components/EnhancedSearchBar";
import OptimizedResults from "@/components/OptimizedResults";
import ResponsiveFiltersContainer from "@/components/ResponsiveFiltersContainer";
import AdvancedSearch from "@/components/AdvancedSearch";
import websocketService from "@/lib/services/websocketService";
import { fetchPresets } from "@/store/searchPresets";
import { useAppDispatch } from "@/store/hook";

export default function Home() {
  const appDispatch = useAppDispatch();
  const dispatch = useDispatch();
  const loader = useSelector((state: RootState) => state.counter.loader);
  const [render, setRender] = useState(true);
  
  useEffect(() => {
    // Initialize the websocket service
    websocketService.initialize(appDispatch);
    
    // Connect to default room
    const username = `User_${Math.floor(Math.random() * 1000)}`;
    websocketService.connect('space-explorer-default', username);
    
    // Fetch saved search presets
    appDispatch(fetchPresets());
    
    // Cleanup on unmount
    return () => {
      websocketService.disconnect();
    };
  }, [appDispatch]);

  return (
    <div className="h-screen w-screen flex flex-col items-center transition-all">
      {loader ? <div className="absolute h-full w-full bg-black/50 backdrop-blur-md flex flex-col justify-center items-center"><Loader/></div> : <></>}
      <div className="md:4/5 lg:w-3/5 bg-white/10 h-full">
        <div className="h-[5%]"><MoveFilter render={render} setRender={setRender}/></div>
        <div className="h-[10%] flex flex-col items-center justify-center">
          <EnhancedSearchBar />
          <AdvancedSearch />
        </div>
        <div className="h-[85%]">
          <div className="flex flex-col md:flex-row h-full">
            <ResponsiveFiltersContainer />
            <div className="flex-1 overflow-y-auto">
              {render ? <LowerHalf render={render}/> : <OptimizedResults />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}