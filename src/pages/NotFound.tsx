import { Compass } from 'lucide-react';
import { FullPageState } from '@/components/common/FullPageState';

export function NotFound() {
  return (
    <FullPageState
      icon={Compass}
      title="Page not found"
      message="The link may be broken. If you're dining in, scan the QR code on your table."
    />
  );
}
