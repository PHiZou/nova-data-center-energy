import type { AppData } from './types';
import { ScrollObserver, setupNavHighlighting } from './scroll/observer';
import { animateCounter } from './scroll/transitions';

// Lazy-load chart modules
async function loadCharts() {
  const [
    { FacilityMap },
    { DemandTimeline },
    { GridStress },
    { EnergySankey },
    { WaterHeatmap },
    { TaxRevenue },
    { CompanyTreemap },
    { ConnectionQueue },
  ] = await Promise.all([
    import('./charts/facility-map'),
    import('./charts/demand-timeline'),
    import('./charts/grid-stress'),
    import('./charts/energy-sankey'),
    import('./charts/water-heatmap'),
    import('./charts/tax-revenue'),
    import('./charts/company-treemap'),
    import('./charts/connection-queue'),
  ]);
  return { FacilityMap, DemandTimeline, GridStress, EnergySankey, WaterHeatmap, TaxRevenue, CompanyTreemap, ConnectionQueue };
}

async function loadData(): Promise<AppData> {
  const [facilities, demand, energyMix, water, financial, queue, companies, topology] =
    await Promise.all([
      fetch('./data/facilities.json').then((r) => r.json()),
      fetch('./data/demand.json').then((r) => r.json()),
      fetch('./data/energy-mix.json').then((r) => r.json()),
      fetch('./data/water.json').then((r) => r.json()),
      fetch('./data/financial.json').then((r) => r.json()),
      fetch('./data/queue.json').then((r) => r.json()),
      fetch('./data/companies.json').then((r) => r.json()),
      fetch('./data/geo/us-counties.topojson').then((r) => r.json()),
    ]);

  return { facilities, demand, energyMix, water, financial, queue, companies, topology };
}

async function main() {
  // Setup nav
  setupNavHighlighting();

  // Load data and chart modules in parallel
  const [data, charts] = await Promise.all([loadData(), loadCharts()]);

  const {
    FacilityMap, DemandTimeline, GridStress, EnergySankey,
    WaterHeatmap, TaxRevenue, CompanyTreemap, ConnectionQueue
  } = charts;

  // Initialize all charts
  const facilityMap = new FacilityMap('facility-map');
  facilityMap.init(data.topology, data.facilities);

  const demandTimeline = new DemandTimeline('demand-chart');
  demandTimeline.init(data.demand);

  const gridStress = new GridStress('grid-gauge-container');
  gridStress.init();

  const energySankey = new EnergySankey('sankey-container');
  energySankey.init(data.energyMix);

  const waterHeatmap = new WaterHeatmap('water-heatmap');
  waterHeatmap.init(data.water);

  const taxRevenue = new TaxRevenue('tax-revenue-chart');
  taxRevenue.init(data.financial);

  const companyTreemap = new CompanyTreemap('treemap-container');
  companyTreemap.init(data.companies);

  const connectionQueue = new ConnectionQueue('queue-chart');
  connectionQueue.init(data.queue);

  // Animate hero counters
  const statFacilities = document.getElementById('stat-facilities');
  if (statFacilities) {
    setTimeout(() => {
      animateCounter(statFacilities, 354, 2000, (n) => Math.round(n).toString());
    }, 500);
  }

  // Setup scroll observer
  const observer = new ScrollObserver();

  // Map section scroll steps
  observer.observe('.scroll-step[data-step^="map-"]', (step) => {
    facilityMap.update(step);
  });

  // Demand section scroll steps
  const equivCountEl = document.getElementById('equiv-count');

  observer.observe('.scroll-step[data-step^="demand-"]', (step) => {
    demandTimeline.update(step);

    if (step === 'demand-3' && equivCountEl) {
      const homes = demandTimeline.getEquivalentHomes(2024);
      animateCounter(equivCountEl, homes, 1500, (n) =>
        `${(n / 1_000_000).toFixed(1)}M`
      );
    }
  });

  // Energy section scroll steps
  observer.observe('.scroll-step[data-step^="energy-"]', (_step) => {
    // Sankey doesn't have discrete steps, just shows on scroll
  });
}

// Kick off
main().catch((err) => {
  console.error('Failed to initialize NOVA visualization:', err);
  // Show fallback message
  document.body.innerHTML += `
    <div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      background:white;padding:2rem;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,0.2);
      max-width:400px;text-align:center;">
      <h3>Loading Error</h3>
      <p>Failed to load visualization data. Run <code>npm run dev</code> to start the dev server.</p>
      <pre style="font-size:11px;text-align:left;background:#f8fafc;padding:1rem;border-radius:4px;overflow:auto">${err}</pre>
    </div>
  `;
});
