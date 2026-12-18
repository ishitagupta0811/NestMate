// App.jsx: the route table: which URL shows which page.
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import PageTransition from './components/layout/PageTransition';
import ProtectedRoute from './components/common/ProtectedRoute';
import Landing from './pages/Landing';
import Choose from './pages/Choose';
import Login from './pages/Login';
import Register from './pages/Register';
import BrowseListings from './pages/BrowseListings';
import ListingDetail from './pages/ListingDetail';
import PostListing from './pages/PostListing';
import MyListings from './pages/MyListings';
import EditListing from './pages/EditListing';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Every page fades in when the URL changes */}
        <PageTransition>
          <Routes>
            {/* Public pages */}
            <Route path="/" element={<Landing />} />
            <Route path="/start" element={<Choose />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/flats" element={<BrowseListings />} />
            <Route path="/flats/:id" element={<ListingDetail />} />

            {/* Pages that need login: ProtectedRoute sends guests to /login first */}
            <Route element={<ProtectedRoute />}>
              <Route path="/post" element={<PostListing />} />
              <Route path="/my-listings" element={<MyListings />} />
              <Route path="/my-listings/:id/edit" element={<EditListing />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
