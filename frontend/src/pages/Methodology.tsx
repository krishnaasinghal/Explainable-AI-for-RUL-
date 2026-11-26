import React from 'react';
import { Database, Cog, Cpu, Share2 } from 'lucide-react';

export const Methodology: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Methodology</h1>
        <p className="text-slate-400 mt-2">Understanding the data pipeline and machine learning approach.</p>
      </div>

      <div className="space-y-6">
        
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Database className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">1. C-MAPSS Dataset</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            The Commercial Modular Aero-Propulsion System Simulation (C-MAPSS) dataset provided by NASA contains simulated run-to-failure degradation trajectories for turbofan engines. It consists of multiple multivariate time series where each engine starts with different initial wear and manufacturing variations.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Cog className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">2. RUL Label Generation & Preprocessing</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            Training RUL is calculated as final engine cycle minus current cycle and capped at 125 cycles. Supplied test RUL labels are preserved in raw form and are also evaluated after capping at 125. Engine IDs are split 80/20 with seed 42 before low-variance feature identification or Min-Max scaling. Rolling features are generated only within each engine trajectory.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Cpu className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">3. Machine Learning Model (XGBoost)</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            We use eXtreme Gradient Boosting (XGBoost), a highly efficient tree-based ensemble method, for regression. It handles non-linear relationships well and provides robust performance against outliers. The model learns complex patterns from the 21 sensor readings and 3 operational settings to predict the RUL.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Share2 className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">4. SHAP Explainability</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            To make the AI predictions transparent, we utilize SHAP (SHapley Additive exPlanations). It breaks down a prediction to show the exact impact of each sensor reading. Positive SHAP values indicate factors that increase the predicted RUL (healthy indicators), while negative values highlight factors accelerating degradation.
          </p>
        </div>

      </div>
    </div>
  );
};
export default Methodology;
