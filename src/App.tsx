import { Routes, Route, BrowserRouter } from "react-router";
import IndexRoutes from "./routes/index.routes";
import { TopLoader } from "./components/extra/TopLoader";
import AppProvider from "./providers";

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <TopLoader />
        <Routes>
          <Route path="*" element={<IndexRoutes />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
