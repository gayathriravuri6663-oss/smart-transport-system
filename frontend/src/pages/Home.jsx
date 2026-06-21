import { Link } from 'react-router-dom';
import { Bus, Search, Shield, CreditCard, Ticket } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const features = [
  { icon: Search, title: 'Search & Compare', desc: 'Find the best transport options across Bus, Train, Flight, Car, and Bike.' },
  { icon: CreditCard, title: 'Easy Payment', desc: 'Pay via UPI, Debit Card, Credit Card, or Net Banking.' },
  { icon: Ticket, title: 'Instant Tickets', desc: 'Download PDF tickets instantly after booking confirmation.' },
  { icon: Shield, title: 'Secure Booking', desc: 'JWT authentication and encrypted password storage for your safety.' },
];

const Home = () => (
  <>
    <Navbar />
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 px-4 py-20 text-white sm:px-6">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-white" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-white" />
      </div>
      <div className="relative mx-auto max-w-7xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur">
          <Bus className="h-4 w-4" />
          Multi-Transport Booking Platform
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          Book Your Journey
          <br />
          <span className="text-primary-200">All in One Place</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-primary-100">
          Search, compare, and book Bus, Train, Flight, Car, and Bike from a single platform.
          Fast, secure, and hassle-free travel booking.
        </p>
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            to="/register"
            className="rounded-xl bg-white px-8 py-3.5 text-lg font-semibold text-primary-700 shadow-lg transition hover:bg-primary-50"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="rounded-xl border-2 border-white/30 px-8 py-3.5 text-lg font-semibold text-white transition hover:bg-white/10"
          >
            Login
          </Link>
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 className="mb-10 text-center text-3xl font-bold text-gray-900">Why Choose Smart Transport?</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
              <f.icon className="h-7 w-7" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
            <p className="text-sm text-gray-500">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>

    <section className="bg-primary-50 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl text-center">
        <h2 className="text-3xl font-bold text-gray-900">Ready to Travel?</h2>
        <p className="mt-3 text-gray-600">Create an account and start booking your next journey today.</p>
        <Link
          to="/register"
          className="mt-6 inline-block rounded-xl bg-primary-600 px-8 py-3 text-lg font-semibold text-white hover:bg-primary-700"
        >
          Sign Up Free
        </Link>
      </div>
    </section>
    <Footer />
  </>
);

export default Home;
