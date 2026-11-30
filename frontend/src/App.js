import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import DaftarObat from "./pages/DaftarObat";
import MonitoringStok from "./pages/MonitoringStok";
import MonitoringKadaluarsa from "./pages/MonitoringKadaluarsa";
import TambahObat from "./pages/TambahObat";
import EditObat from "./pages/EditObat";
import RiwayatStok from "./pages/RiwayatStok";

function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#f5f9f6] text-slate-800 lg:flex">
        <BrowserRouter>
          <Navbar />
          <main className="min-w-0 flex-1">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/inventaris" element={<DaftarObat />} />
              <Route path="/monitoring-stok" element={<MonitoringStok />} />
              <Route
                path="/monitoring-kadaluarsa"
                element={<MonitoringKadaluarsa />}
              />
              <Route path="/tambah" element={<TambahObat />} />
              <Route path="/edit/:id" element={<EditObat />} />
              <Route path="/riwayat" element={<RiwayatStok />} />
            </Routes>
          </main>
        </BrowserRouter>
      </div>
    </ToastProvider>
  );
}

export default App;
