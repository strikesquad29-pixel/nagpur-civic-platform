// Placeholder root component for the project foundation.
// Do NOT add feature UI here yet — see PROJECT_CONTRACT.md and
// HANDOFF.md. Developer 1 wires real routing/providers once
// auth + shared types land; Developer 2/3 build the actual
// citizen/government screens under src/pages/.

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center p-8">
      <div>
        <h1 className="text-2xl font-semibold">Nagpur Civic Platform</h1>
        <p className="text-sm text-gray-500 mt-2">
          Project foundation only — see PROJECT_CONTRACT.md, DATABASE.md,
          and API_CONTRACT.md before building features.
        </p>
      </div>
    </div>
  );
}

export default App;
