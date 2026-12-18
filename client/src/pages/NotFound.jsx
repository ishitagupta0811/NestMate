// pages/NotFound.jsx: any URL that doesn't match a route.
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import usePageTitle from '../hooks/usePageTitle';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="page max-w-xl">
      <EmptyState
        title="Page not found"
        message="The page you're looking for doesn't exist."
        action={<Link to="/" className="btn btn-primary">Go home</Link>}
      />
    </div>
  );
}
