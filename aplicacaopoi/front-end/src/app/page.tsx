import { Header } from '@/components/Header';
import { PoiWorkspace } from '@/components/PoiWorkspace';

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <PoiWorkspace />
      </main>
    </>
  );
}
