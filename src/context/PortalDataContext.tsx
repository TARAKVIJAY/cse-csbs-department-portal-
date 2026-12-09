"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { SEED_DATA } from "@/data/seedData";
import { fetchPortalData } from "@/lib/dataService";
import { PortalData } from "@/types/portal";

interface PortalDataContextValue {
  data: PortalData;
  setData: React.Dispatch<React.SetStateAction<PortalData>>;
  source: "supabase" | "demo";
  cloudIsEmpty: boolean;
  loading: boolean;
  refreshData: () => Promise<void>;
}

const PortalDataContext = createContext<PortalDataContextValue>({
  data: SEED_DATA,
  setData: () => {},
  source: "demo",
  cloudIsEmpty: false,
  loading: true,
  refreshData: async () => {},
});

export function PortalDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortalData>(SEED_DATA);
  const [source, setSource] = useState<"supabase" | "demo">("demo");
  const [cloudIsEmpty, setCloudIsEmpty] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchPortalData();
      setData(res.data);
      setSource(res.source);
      setCloudIsEmpty(res.cloudIsEmpty);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  return (
    <PortalDataContext.Provider
      value={{ data, setData, source, cloudIsEmpty, loading, refreshData }}
    >
      {children}
    </PortalDataContext.Provider>
  );
}

export function usePortalData() {
  return useContext(PortalDataContext);
}
