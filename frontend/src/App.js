import { TopRail } from './topRail';
import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';

const RedBand = () => <div className="red-band" aria-hidden="true" />;

function App() {
  return (
    <div className="app-shell">
      <TopRail />
      <PipelineToolbar />
      <RedBand />
      <PipelineUI />
    </div>
  );
}

export default App;