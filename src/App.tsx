import React from 'react';
import BeefreeEditor from './BeefreeEditor';

// --- Optional Helper Component (Standard React Pattern) ---
function DocsButton() {
  return (
    <a
      href="https://docs.beefree.io/beefree-sdk"
      target="_blank"
      rel="noopener noreferrer"
      // Note: Assuming a global CSS framework/file is used for these classes
      className="p-3 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition duration-200"
    >
      Read the SDK Docs
    </a>
  );
}

// --- Main App Component ---
export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8">
      <header className="bg-white p-6 shadow-lg rounded-xl mb-6 flex flex-col sm:flex-row items-center justify-between border-b border-gray-200">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-4 sm:mb-0">
          Custom File Picker Demo (Secured V2 Auth)
        </h1>
        <DocsButton />
      </header>

      <main className="container mx-auto">
        {/* CRITICAL: This line renders the Beefree editor logic */}
        <BeefreeEditor />
      </main>
    </div>
  );
}
