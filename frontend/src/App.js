import { BrowserRouter, Route, Routes } from "react-router-dom";
import DaftarObat from "./pages/DaftarObat";
import TambahObat from "./pages/TambahObat";
import EditObat from "./pages/EditObat";
import RiwayatStok from "./pages/RiwayatStok";

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DaftarObat />} />
          <Route path="/tambah" element={<TambahObat />} />
          <Route path="/edit/:id" element={<EditObat />} />
          <Route path="/riwayat" element={<RiwayatStok />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
