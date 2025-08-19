import React, { useState } from 'react';

export default function FileExplorer() {
  const [currentFolder, setCurrentFolder] = useState(null);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside style={{ width: '250px', borderRight: '1px solid #ddd', padding: '1rem' }}>
        <h3>Folders</h3>
      </aside>
      <main style={{ flexGrow: 1, padding: '1rem' }}>
        <nav style={{ marginBottom: '1rem' }}>
          <span>Root {'>'} Folder 1 {'>'} Folder 2</span>
        </nav>
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, 150px)',
            gap: '1rem',
          }}
        >
          <div style={{ border: '1px solid #ccc', padding: '1rem', textAlign: 'center' }}>
            📁 Folder 1
          </div>
          <div style={{ border: '1px solid #ccc', padding: '1rem', textAlign: 'center' }}>
            📄 File 1.txt
          </div>
        </section>
      </main>
    </div>
  );
}
