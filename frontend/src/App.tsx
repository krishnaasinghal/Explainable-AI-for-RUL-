import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import EngineAnalysis from './pages/EngineAnalysis';
import SensorAnalytics from './pages/SensorAnalytics';
import Explainability from './pages/Explainability';
import DatasetExplorer from './pages/DatasetExplorer';
import ModelPerformance from './pages/ModelPerformance';
import Methodology from './pages/Methodology';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="engine-analysis" element={<EngineAnalysis />} />
          <Route path="sensor-analytics" element={<SensorAnalytics />} />
          <Route path="explainability" element={<Explainability />} />
          <Route path="dataset-explorer" element={<DatasetExplorer />} />
          <Route path="model-performance" element={<ModelPerformance />} />
          <Route path="methodology" element={<Methodology />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App;
