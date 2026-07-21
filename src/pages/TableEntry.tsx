import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QrCode, TriangleAlert } from 'lucide-react';
import { useTable } from '@/contexts/TableContext';
import { resolveTable } from '@/services/table.service';
import { FullPageState } from '@/components/common/FullPageState';
import { Spinner } from '@/components/common/Spinner';
import { ROUTES } from '@/constants';

type State = 'resolving' | 'invalid' | 'error';

/** Landing route for a scanned QR (/t/:token): resolves the table, then enters the menu. */
export function TableEntry() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { setTable } = useTable();
  const [state, setState] = useState<State>('resolving');
  const done = useRef(false); // guard against StrictMode double-run

  useEffect(() => {
    if (done.current) return;
    done.current = true;

    if (!token) {
      setState('invalid');
      return;
    }

    resolveTable(token)
      .then((table) => {
        if (!table) {
          setState('invalid');
          return;
        }
        setTable(table);
        navigate(ROUTES.menu, { replace: true });
      })
      .catch(() => setState('error'));
  }, [token, setTable, navigate]);

  if (state === 'invalid') {
    return (
      <FullPageState
        icon={QrCode}
        title="Table not found"
        message="This QR code isn't valid or is no longer active. Please ask our staff for help."
      />
    );
  }

  if (state === 'error') {
    return (
      <FullPageState
        icon={TriangleAlert}
        title="Something went wrong"
        message="We couldn't load your table. Please check your connection and scan again."
      />
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center">
      <Spinner className="h-7 w-7 text-brick" />
    </div>
  );
}
