import { FileScan } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-black text-white shadow-md border-b-2 border-red-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <FileScan className="h-8 w-8 mr-3 text-red-500" />
            <h1 className="text-2xl font-bold font-headline">
              WormGPT
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
