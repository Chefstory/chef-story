import { useCallback, useState } from 'react';
import { clearAddOnSession, readAddOnSession, type AddOnSession } from '@/utils/addOnSession';

/**
 * The add-on order being built, if any. Read once on mount — every screen that
 * cares is reached by navigation, so a remount always picks up the latest.
 */
export function useAddOnSession(): { addOn: AddOnSession | null; cancel: () => void } {
  const [addOn, setAddOn] = useState<AddOnSession | null>(readAddOnSession);

  const cancel = useCallback(() => {
    clearAddOnSession();
    setAddOn(null);
  }, []);

  return { addOn, cancel };
}
