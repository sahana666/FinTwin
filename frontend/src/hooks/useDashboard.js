import { useCallback, useEffect, useState } from "react";

import { dashboardApi } from "../services/api";

const useDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await dashboardApi.get();

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load your financial dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    dashboard,
    loading,
    error,
    refresh: fetchDashboard,
  };
};

export default useDashboard;