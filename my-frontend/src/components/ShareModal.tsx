import React, { useState, useEffect, useCallback } from "react";

type SharedUser = {
  email: string;
  permission: "viewer" | "editor";
};

interface FileOrFolder {
  id: string;
  name: string;
  type: "file" | "folder";
  url?: string;
}

interface FolderStructure {
  [folderId: string]: FileOrFolder[];
}

interface ShareModalProps {
  fileName: string;
  sharedUsers: SharedUser[];
  onClose: () => void;
  onUpdateSharedUsers: (users: SharedUser[]) => void;
}

const ShareModal: React.FC<ShareModalProps> = ({
  fileName,
  sharedUsers,
  onClose,
  onUpdateSharedUsers,
}) => {
  const [newEmail, setNewEmail] = useState("");

  const addUser = () => {
    if (!newEmail.trim()) return;
    if (sharedUsers.find((u) => u.email === newEmail.trim())) {
      alert("User already added");
      return;
    }
    onUpdateSharedUsers([...sharedUsers, { email: newEmail.trim(), permission: "viewer" }]);
    setNewEmail("");
  };

  const updatePermission = (index: number, permission: "viewer" | "editor") => {
    const updated = [...sharedUsers];
    updated[index].permission = permission;
    onUpdateSharedUsers(updated);
  };

  const removeUser = (index: number) => {
    const updated = [...sharedUsers];
    updated.splice(index, 1);
    onUpdateSharedUsers(updated);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "white",
          padding: 20,
          borderRadius: 8,
          width: 400,
          maxWidth: "90%",
          maxHeight: "80vh",
          overflowY: "auto",
        }}
      >
        <h2 className="mb-4">Sharing settings for: {fileName}</h2>

        <div className="mb-4">
          <input
            type="email"
            placeholder="Add user email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="border p-2 rounded w-full mb-2"
          />
          <button
            onClick={addUser}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            type="button"
          >
            Add User
          </button>
        </div>

        {sharedUsers.length === 0 && <p>No users added yet.</p>}
        <ul>
          {sharedUsers.map((user, index) => (
            <li
              key={user.email}
              className="flex items-center justify-between mb-2 border-b pb-2"
            >
              <span>{user.email}</span>
              <select
                value={user.permission}
                onChange={(e) =>
                  updatePermission(index, e.target.value as "viewer" | "editor")
                }
                className="border p-1 rounded"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
              </select>
              <button
                onClick={() => removeUser(index)}
                className="ml-2 text-red-600 hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          type="button"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default function Dashboard() {
  // Folder data state (mock backend)
  const [folderStructure, setFolderStructure] = useState<FolderStructure>({
    root: [
      { id: "f1", name: "Folder 1", type: "folder" },
      { id: "f2", name: "File 1.txt", type: "file" },
      { id: "img1", name: "Image 1.jpg", type: "file" },
      { id: "pdf1", name: "Document 1.pdf", type: "file" },
      { id: "txt1", name: "Notes.txt", type: "file" },
    ],
    f1: [
      { id: "f3", name: "Folder 2", type: "folder" },
      { id: "f4", name: "File 2.txt", type: "file" },
    ],
    f3: [{ id: "f5", name: "File 3.txt", type: "file" }],
  });

  const [currentFolderId, setCurrentFolderId] = useState<string>("root");
  const [breadcrumb, setBreadcrumb] = useState<{ id: string; name: string }[]>([
    { id: "root", name: "My Drive" },
  ]);
  const [files, setFiles] = useState<FileOrFolder[]>([]);
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Uploading files state (from previous step)
  const [uploadingFiles, setUploadingFiles] = useState<
    { file: File; progress: number; status: "uploading" | "success" | "error" }[]
  >([]);

  // --- NEW: Preview state ---
  const [previewFile, setPreviewFile] = useState<FileOrFolder | null>(null);

  // --- NEW: Sharing state ---
  const [sharingFile, setSharingFile] = useState<FileOrFolder | null>(null);
  const [sharedUsersMap, setSharedUsersMap] = useState<{ [fileId: string]: SharedUser[] }>({});

  // Load files from current folder id
  useEffect(() => {
    setFiles(folderStructure[currentFolderId] || []);
  }, [currentFolderId, folderStructure]);

  // Navigate into folder
  const onFolderClick = (item: FileOrFolder) => {
    if (item.type === "folder") {
      setBreadcrumb([...breadcrumb, { id: item.id, name: item.name }]);
      setCurrentFolderId(item.id);
    } else {
      // Open preview for files
      setPreviewFile(item);
    }
  };

  // Navigate using breadcrumb
  const onBreadcrumbClick = (index: number) => {
    const newBreadcrumb = breadcrumb.slice(0, index + 1);
    setBreadcrumb(newBreadcrumb);
    setCurrentFolderId(newBreadcrumb[newBreadcrumb.length - 1].id);
  };

  // Create new folder handler
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) {
      alert("Folder name cannot be empty");
      return;
    }

    const newId = `f${Date.now()}`;

    const newFolder: FileOrFolder = {
      id: newId,
      name: newFolderName.trim(),
      type: "folder",
    };

    setFolderStructure((prev) => {
      const updatedCurrent = [...(prev[currentFolderId] || []), newFolder];
      return {
        ...prev,
        [currentFolderId]: updatedCurrent,
        [newId]: [],
      };
    });

    setShowNewFolderInput(false);
    setNewFolderName("");
  };

  // Handle files dropped or selected (upload simulation)
  const handleFilesUpload = useCallback(
    (selectedFiles: FileList | null) => {
      if (!selectedFiles) return;

      const filesArray = Array.from(selectedFiles);
      const uploading = filesArray.map((file) => ({
        file,
        progress: 0,
        status: "uploading" as const,
      }));

      setUploadingFiles((prev) => [...prev, ...uploading]);

      filesArray.forEach((file) => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          setUploadingFiles((prev) =>
            prev.map((uf) =>
              uf.file === file ? { ...uf, progress: Math.min(progress, 100) } : uf
            )
          );
          if (progress >= 100) {
            clearInterval(interval);
            setUploadingFiles((prev) =>
              prev.map((uf) => (uf.file === file ? { ...uf, status: "success" } : uf))
            );

            setFolderStructure((prev) => {
              const newFile: FileOrFolder = {
                id: `f${Date.now()}`,
                name: file.name,
                type: "file",
              };
              const updatedCurrent = [...(prev[currentFolderId] || []), newFile];
              return {
                ...prev,
                [currentFolderId]: updatedCurrent,
              };
            });
          }
        }, 200);
      });
    },
    [currentFolderId]
  );

  // Drag & drop handlers
  const [dragOver, setDragOver] = useState(false);
  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
  };
  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFilesUpload(e.dataTransfer.files);
  };

  // --- Helper: Render preview content based on file type ---
  
  return (
    <div className="p-4 max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <nav className="mb-4">
        {breadcrumb.map((crumb, i) => (
          <span key={crumb.id}>
            <button
              onClick={() => onBreadcrumbClick(i)}
              className="text-blue-600 hover:underline focus:outline-none"
              type="button"
            >
              {crumb.name}
            </button>
            {i < breadcrumb.length - 1 && " / "}
          </span>
        ))}
      </nav>

      {/* New Folder UI */}
      <div className="mb-4">
        {!showNewFolderInput ? (
          <button
            onClick={() => setShowNewFolderInput(true)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            type="button"
          >
            New Folder
          </button>
        ) : (
          <div>
            <input
              type="text"
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="border px-2 py-1 mr-2 rounded"
            />
            <button
              onClick={handleCreateFolder}
              className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 mr-2"
              type="button"
            >
              Create
            </button>
            <button
              onClick={() => {
                setShowNewFolderInput(false);
                setNewFolderName("");
              }}
              className="bg-gray-400 text-white px-4 py-1 rounded hover:bg-gray-500"
              type="button"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Drag and drop upload area */}
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`border-dashed border-4 rounded p-6 mb-6 text-center cursor-pointer ${
          dragOver ? "border-blue-500 bg-blue-50" : "border-gray-300"
        }`}
        onClick={() => {
          const input = document.getElementById("fileInput");
          if (input) input.click();
        }}
      >
        <p className="text-gray-600">
          Drag & drop files here, or click to select files to upload
        </p>
        <input
          type="file"
          id="fileInput"
          multiple
          onChange={(e) => handleFilesUpload(e.target.files)}
          className="hidden"
        />
      </div>

      {/* Upload progress */}
      {uploadingFiles.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold mb-2">Uploading Files:</h3>
          {uploadingFiles.map(({ file, progress, status }) => (
            <div key={file.name} className="mb-2">
              <div className="flex justify-between">
                <span>{file.name}</span>
                <span>
                  {status === "uploading"
                    ? `${progress}%`
                    : status === "success"
                    ? "✓ Uploaded"
                    : "✗ Error"}
                </span>
              </div>
              <div className="w-full bg-gray-300 h-2 rounded">
                <div
                  className={`h-2 rounded ${
                    status === "success"
                      ? "bg-green-500"
                      : status === "error"
                      ? "bg-red-500"
                      : "bg-blue-500"
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Files & folders list */}
      <ul className="border rounded p-4">
        {files.length === 0 && <li>No files or folders found.</li>}
        {files.map((item) => (
          <li
            key={item.id}
            className="flex justify-between items-center py-1 hover:bg-gray-100"
          >
            <div
              className="cursor-pointer flex-grow"
              onClick={() => item.type === "folder" && onFolderClick(item)}
              role={item.type === "folder" ? "button" : undefined}
              tabIndex={item.type === "folder" ? 0 : undefined}
              onKeyDown={(e) => {
                if (e.key === "Enter" && item.type === "folder") {
                  onFolderClick(item);
                }
              }}
            >
              {item.type === "folder" ? "📁" : "📄"} {item.name}
            </div>
            <button
              className="text-sm text-blue-600 hover:underline ml-2"
              onClick={() => setSharingFile(item)}
              type="button"
            >
              Share
            </button>
          </li>
        ))}
      </ul>

      {/* Preview Modal */}
      {previewFile && (
        <div
          onClick={() => setPreviewFile(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "white",
              padding: 20,
              borderRadius: 8,
              maxWidth: "90%",
              maxHeight: "90%",
              overflow: "auto",
              boxShadow: "0 0 10px rgba(0,0,0,0.25)",
            }}
          >
            <h2 className="mb-4">{previewFile.name}</h2>
            {(() => {
              const name = previewFile.name.toLowerCase();

              if (name.match(/\.(jpeg|jpg|gif|png|bmp|webp)$/)) {
                return (
                  <img
                    src={
                      previewFile.url ||
                      "https://via.placeholder.com/600x400?text=No+Image+URL"
                    }
                    alt={previewFile.name}
                    style={{ maxWidth: "100%", maxHeight: "70vh", borderRadius: 4 }}
                  />
                );
              } else if (name.endsWith(".pdf")) {
                return (
                  <iframe
                    src={previewFile.url || "https://example.com/sample.pdf"}
                    title={previewFile.name}
                    style={{ width: "100%", height: "70vh", border: "none", borderRadius: 4 }}
                  />
                );
              } else if (
                name.endsWith(".txt") ||
                name.endsWith(".md") ||
                name.endsWith(".json")
              ) {
                return (
                  <pre
                    style={{
                      maxHeight: "70vh",
                      overflowY: "auto",
                      backgroundColor: "#f3f3f3",
                      padding: 16,
                      borderRadius: 4,
                    }}
                  >
                    This is a preview of the text file: <b>{previewFile.name}</b>
                    {"\n\n"}
                    (In a real app, you'd fetch and display the actual file content here.)
                  </pre>
                );
              } else {
                return <p>No preview available for this file type.</p>;
              }
            })()}
            <button
              onClick={() => setPreviewFile(null)}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              type="button"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {sharingFile && (
        <ShareModal
          fileName={sharingFile.name}
          sharedUsers={sharedUsersMap[sharingFile.id] || []}
          onClose={() => setSharingFile(null)}
          onUpdateSharedUsers={(users) =>
            setSharedUsersMap((prev) => ({
              ...prev,
              [sharingFile.id]: users,
            }))
          }
        />
      )}
    </div>
  );
}
