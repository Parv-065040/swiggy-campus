import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui';

export default function NotFound() {
  return (
    <EmptyState
      icon={<Compass size={28} aria-hidden />}
      title="Page not found"
      body="That route doesn’t exist in the Swiggy Campus prototype."
      action={
        <Link to="/" className="btn-primary">
          Back to Student Home
        </Link>
      }
    />
  );
}
