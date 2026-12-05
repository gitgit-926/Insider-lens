import { useCallback, useState } from 'react';
import { useWorkbench } from '@/context/WorkbenchContext';

export interface ViewStateController {
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Coordinates simulated loading/error state previews and recovery transitions
 * without issuing fake backend API requests.
 */
export function useViewState(): ViewStateController {
  const { settings, updateSettings } = useWorkbench();
  const [refreshing, setRefreshing] = useState(false);

  const retry = useCallback(() => {
    updateSettings((prev) => ({
      ...prev,
      simulatedLoadingPreview: false,
      simulatedErrorPreview: false,
    }));
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 220);
  }, [updateSettings]);

  const error = settings.simulatedErrorPreview
    ? 'Simulated Telemetry Read Error: Backend API service (Phase 2) is disconnected or preview error state was enabled in Settings.'
    : null;

  return {
    isLoading: refreshing || settings.simulatedLoadingPreview,
    error,
    retry,
  };
}
