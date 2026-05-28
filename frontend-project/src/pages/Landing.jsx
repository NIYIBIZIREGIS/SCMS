import { Link } from 'react-router-dom';
import { HiTruck, HiCube, HiClipboardDocumentList, HiChartBar } from 'react-icons/hi2';
import Footer from '../components/Footer';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-[#2D0A4E] to-purple-900">
      <header className="px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">
            <span className="text-purple-400">Supply</span>Net
          </h1>
          <div className="flex gap-3">
            <Link
              to="/auth"
              className="px-5 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white border border-purple-500/30 hover:border-purple-500/60 transition-all"
            >
              Login
            </Link>
            <Link
              to="/auth"
              className="px-5 py-2 rounded-lg text-sm font-medium bg-purple-600 text-white hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/30"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="fade-in">
          <h2 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-6">
            Supply Chain
            <br />
            <span className="text-purple-400">Management System</span>
          </h2>
          <p className="text-lg text-purple-200/70 max-w-2xl mx-auto mb-10">
            Streamline your supply chain operations with our comprehensive management platform.
            Track suppliers, monitor shipments, manage deliveries, and generate insightful reports
            all in one place.
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-500 transition-all shadow-xl shadow-purple-600/40 text-lg"
          >
            Get Started Now
            <HiTruck size={22} />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: HiTruck, title: 'Supplier Management', desc: 'Easily manage supplier information, codes, and contact details in one centralized database.' },
            { icon: HiCube, title: 'Shipment Tracking', desc: 'Monitor shipment progress with real-time status updates and comprehensive tracking capabilities.' },
            { icon: HiClipboardDocumentList, title: 'Delivery Management', desc: 'Track deliveries, update statuses, and ensure timely completion of all logistics operations.' },
          ].map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div key={i} className="glass-dark rounded-2xl p-8 text-center hover:translate-y-[-4px] transition-all duration-300 fade-in" style={{ animationDelay: `${i * 150}ms` }}>
                <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-purple-600/30 flex items-center justify-center">
                  <Icon className="text-purple-300" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-purple-200/60 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-20 text-center">
        <div className="glass-dark rounded-2xl p-12 fade-in">
          <HiChartBar className="mx-auto text-purple-400 mb-4" size={48} />
          <h3 className="text-2xl font-bold text-white mb-4">Powerful Reports & Analytics</h3>
          <p className="text-purple-200/60 max-w-xl mx-auto mb-8">
            Generate daily, weekly, and monthly reports. Export data as CSV files for further analysis.
            Make data-driven decisions for your supply chain.
          </p>
          <Link
            to="/auth"
            className="px-6 py-3 rounded-xl bg-purple-600 text-white font-medium hover:bg-purple-500 transition-all shadow-lg"
          >
            Explore Dashboard
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
