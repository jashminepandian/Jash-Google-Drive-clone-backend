import React, { useState, useEffect, useCallback, useMemo } from "react";

type SharedUser = {
  email: string;
  permission: "viewer" | "editor";
};

interface FileOrFolder {
  id: string;
  name: string;
  type: "file" | "folder";
  url?: string;
  createdAt?: number;
  size?: number;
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
  // Original folder structure (mock backend)
  const [folderStructure, setFolderStructure] = useState<FolderStructure>({
    root: [
      { id: "f1", name: "Folder 1", type: "folder", createdAt: 1691500000000, size: 0 },
      { id: "f2", name: "File 1.txt", type: "file", createdAt: 1691600000000, size: 1024 },
      { id: "img1", name: "Image 1.jpg", type: "file", createdAt: 1691700000000, size: 500000 },
      { id: "pdf1", name: "Document 1.pdf", type: "file", createdAt: 1691800000000, size: 200000 },
      { id: "txt1", name: "Notes.txt", type: "file", createdAt: 1691900000000, size: 2048 },
    ],
    f1: [
      { id: "f3", name: "Folder 2", type: "folder", createdAt: 1692000000000, size: 0 },
      { id: "f4", name: "File 2.txt", type: "file", createdAt: 1692100000000, size: 3072 },
    ],
    f3: [{ id: "f5", name: "File 3.txt", type: "file", createdAt: 1692200000000, size: 4096 }],
  });

  const [currentFolderId, setCurrentFolderId] = useState<string>("root");
  const [breadcrumb, setBreadcrumb] = useState<{ id: string; name: string }[]>([
    { id: "root", name: "" },
  ]);
  const [files, setFiles] = useState<FileOrFolder[]>([]);

  // New folder creation UI states
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Uploading files state
  const [uploadingFiles, setUploadingFiles] = useState<
    { file: File; progress: number; status: "uploading" | "success" | "error" }[]
  >([]);

  // Preview and sharing
  const [previewFile, setPreviewFile] = useState<FileOrFolder | null>(null);
  const [sharingFile, setSharingFile] = useState<FileOrFolder | null>(null);
  const [sharedUsersMap, setSharedUsersMap] = useState<{ [fileId: string]: SharedUser[] }>({});

  // Search and sort
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<"name" | "size" | "createdAt">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Lazy load count
  const [itemsToShow, setItemsToShow] = useState(20);

  // Drag & drop
  const [dragOver, setDragOver] = useState(false);

  // *** New states for Trash and Versioning ***

  // Trash state: items soft deleted from any folder
  const [trash, setTrash] = useState<FileOrFolder[]>([]);

  // File versions: map file id -> array of previous versions
  const [fileVersions, setFileVersions] = useState<{ [fileId: string]: FileOrFolder[] }>({});

  // View mode: false = normal drive, true = trash view
  const [viewTrash, setViewTrash] = useState(false);

  // Load files of current folder (or empty if trash view)
  useEffect(() => {
    if (!viewTrash) {
      setFiles(folderStructure[currentFolderId] || []);
    } else {
      setFiles(trash);
    }
    setItemsToShow(20);
  }, [currentFolderId, folderStructure, trash, viewTrash]);

  // Navigate into folder
  const onFolderClick = (item: FileOrFolder) => {
    if (item.type === "folder") {
      setBreadcrumb([...breadcrumb, { id: item.id, name: item.name }]);
      setCurrentFolderId(item.id);
      setViewTrash(false); // always exit trash view when navigating folders
    } else {
      setPreviewFile(item);
    }
  };

  // Breadcrumb navigation
  const onBreadcrumbClick = (index: number) => {
    const newBreadcrumb = breadcrumb.slice(0, index + 1);
    setBreadcrumb(newBreadcrumb);
    setCurrentFolderId(newBreadcrumb[newBreadcrumb.length - 1].id);
    setViewTrash(false);
  };

  // Create new folder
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
      createdAt: Date.now(),
      size: 0,
    };

    setFolderStructure((prev) => {
      const updatedCurrent = [...(prev[currentFolderId] || []), newFolder];
      return {
        ...prev,
        [currentFolderId]: updatedCurrent,
        [newId]: [], // empty folder contents
      };
    });
    setShowNewFolderInput(false);
    setNewFolderName("");
  };

  // Soft delete an item (move to trash)
  const softDeleteItem = (item: FileOrFolder) => {
    if (viewTrash) return; // disable soft delete in trash view
    // Remove from current folder's contents
    setFolderStructure((prev) => {
      const updatedCurrent = (prev[currentFolderId] || []).filter((f) => f.id !== item.id);
      return { ...prev, [currentFolderId]: updatedCurrent };
    });
    // Add to trash
    setTrash((prev) => [...prev, item]);
  };

  // Restore an item from trash back to current folder
  const restoreItem = (item: FileOrFolder) => {
    // Remove from trash
    setTrash((prev) => prev.filter((f) => f.id !== item.id));
    // Add back to folderStructure[currentFolderId]
    setFolderStructure((prev) => {
      const updatedCurrent = [...(prev[currentFolderId] || []), item];
      // If folder, ensure folderStructure entry exists
      if (item.type === "folder" && !prev[item.id]) {
        return {
          ...prev,
          [currentFolderId]: updatedCurrent,
          [item.id]: prev[item.id] || [],
        };
      }
      return {
        ...prev,
        [currentFolderId]: updatedCurrent,
      };
    });
  };

  // Permanently delete item from trash
  const permanentlyDeleteItem = (itemId: string) => {
    setTrash((prev) => prev.filter((f) => f.id !== itemId));
  };

  // Upload files with simulated progress + versioning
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
              // Check if file with same name exists in current folder
              const existingFile = (prev[currentFolderId] || []).find(
                (f) => f.name === file.name && f.type === "file"
              );

              const newFile: FileOrFolder = {
                id: existingFile ? existingFile.id : `f${Date.now()}`,
                name: file.name,
                type: "file",
                createdAt: Date.now(),
                size: file.size,
              };

              // If updating existing file => save old version
              if (existingFile) {
                setFileVersions((versions) => {
                  const prevVersions = versions[existingFile.id] || [];
                  return {
                    ...versions,
                    [existingFile.id]: [...prevVersions, existingFile],
                  };
                });

                // Replace existing file with new version
                const updatedCurrent = (prev[currentFolderId] || []).map((f) =>
                  f.id === existingFile.id ? newFile : f
                );

                return {
                  ...prev,
                  [currentFolderId]: updatedCurrent,
                };
              } else {
                // New file
                const updatedCurrent = [...(prev[currentFolderId] || []), newFile];
                return {
                  ...prev,
                  [currentFolderId]: updatedCurrent,
                };
              }
            });
          }
        }, 200);
      });
    },
    [currentFolderId]
  );

  // Drag & drop handlers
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

  // Filter and sort files (works for both trash and normal)
  const filteredSortedFiles = useMemo(() => {
    let filtered = files.filter((item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      let aVal: any;
      let bVal: any;

      if (sortKey === "name") {
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
      } else if (sortKey === "size") {
        aVal = a.size ?? 0;
        bVal = b.size ?? 0;
      } else if (sortKey === "createdAt") {
        aVal = a.createdAt ?? 0;
        bVal = b.createdAt ?? 0;
      } else {
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [files, searchTerm, sortKey, sortOrder]);

  // Load all items at once (changed from incremental 20)
  const loadAll = useCallback(() => {
    setItemsToShow(filteredSortedFiles.length);
  }, [filteredSortedFiles.length]);

  // Preview content rendering
  const renderPreviewContent = () => {
    if (!previewFile) return null;
    const name = previewFile.name.toLowerCase();

    if (name.match(/\.(jpeg|jpg|gif|png|bmp|webp)$/)) {
      return (
        <img
          src={previewFile.url || "https://via.placeholder.com/600x400?text=No+Image+URL"}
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
  };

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

      {/* Tabs for Drive and Trash */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setViewTrash(false)}
          className={`px-4 py-2 rounded ${
            !viewTrash ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
          type="button"
        >
          My Drive
        </button>
        <button
          onClick={() => setViewTrash(true)}
          className={`px-4 py-2 rounded ${
            viewTrash ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
          type="button"
        >
          Trash ({trash.length})
        </button>
      </div>

      {/* New Folder, Search and Sort - only in Drive view */}
      {!viewTrash && (
        <div className="mb-4 flex flex-wrap gap-2 items-center">
          {!showNewFolderInput ? (
            <button
              onClick={() => setShowNewFolderInput(true)}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              type="button"
            >
              New Folder
            </button>
          ) : (
            <>
              <input
                type="text"
                placeholder="Folder name"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                className="border px-2 py-1 rounded"
              />
              <button
                onClick={handleCreateFolder}
                className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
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
            </>
          )}

          {/* Search input */}
          <input
            type="text"
            placeholder="Search files and folders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border px-3 py-2 rounded flex-grow min-w-[200px]"
            aria-label="Search files and folders"
          />

          {/* Sort controls */}
          <div className="flex items-center gap-2">
            <label htmlFor="sortKey" className="text-sm font-medium">
              Sort by:
            </label>
            <select
              id="sortKey"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as any)}
              className="border px-2 py-1 rounded"
            >
              <option value="name">Name</option>
              <option value="size">Size</option>
              <option value="createdAt">Date</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="border px-2 py-1 rounded"
              aria-label={`Change sort order to ${
                sortOrder === "asc" ? "descending" : "ascending"
              }`}
              title={`Sort order: ${sortOrder === "asc" ? "Ascending" : "Descending"}`}
            >
              {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>
        </div>
      )}

      {/* Drag and drop upload area - only in Drive view */}
      {!viewTrash && (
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
      )}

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
      <ul className="border rounded p-4 max-h-[400px] overflow-auto">
        {filteredSortedFiles.length === 0 && <li>No files or folders found.</li>}
        {filteredSortedFiles.slice(0, itemsToShow).map((item) => (
          <li
            key={item.id}
            className="flex justify-between items-center py-1 hover:bg-gray-100"
          >
            <div
              className="cursor-pointer flex-grow"
              onClick={() => onFolderClick(item)}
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

            {/* Buttons depend on view */}

            {!viewTrash ? (
              <>
                {/* Soft Delete button */}
                <button
                  className="text-sm text-red-600 hover:underline ml-2"
                  onClick={() => softDeleteItem(item)}
                  type="button"
                  title="Delete (move to trash)"
                >
                  🗑️
                </button>

                {/* Share button only for non-folders */}
                {item.type === "file" && (
                  <button
                    className="text-sm text-blue-600 hover:underline ml-2"
                    onClick={() => setSharingFile(item)}
                    type="button"
                    title="Share"
                  >
                    Share
                  </button>
                )}

                {/* Versions button for files */}
                {item.type === "file" && (
                  <button
                    className="text-sm text-purple-600 hover:underline ml-2"
                    onClick={() => {
                      // Show versions in preview modal, replace previewFile with special version object
                      setPreviewFile(item);
                    }}
                    type="button"
                    title={`Versions (${(fileVersions[item.id]?.length ?? 0)})`}
                  >
                    📜
                  </button>
                )}
              </>
            ) : (
              // Trash view: restore and permanently delete
              <>
                <button
                  className="text-sm text-green-600 hover:underline ml-2"
                  onClick={() => restoreItem(item)}
                  type="button"
                  title="Restore"
                >
                  ♻️
                </button>
                <button
                  className="text-sm text-red-600 hover:underline ml-2"
                  onClick={() => permanentlyDeleteItem(item.id)}
                  type="button"
                  title="Delete permanently"
                >
                  ❌
                </button>
              </>
            )}
          </li>
        ))}
        {itemsToShow < filteredSortedFiles.length && (
          <li className="text-center mt-2">
            <button
              onClick={loadAll}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              type="button"
            >
              Load More
            </button>
          </li>
        )}
      </ul>

      {/* Preview Modal (file preview + versioning UI) */}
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
              overflow: "auto",
              boxShadow: "0 0 10px rgba(0,0,0,0.25)",
              width: "600px",
              maxHeight: "80vh",
            }}
          >
            <h2 className="mb-4">{previewFile.name}</h2>

            {/* Show versions if file has versions */}
            {fileVersions[previewFile.id] && fileVersions[previewFile.id].length > 0 && (
              <>
                <h3 className="mb-2">Versions:</h3>
                <ul className="mb-4 max-h-40 overflow-auto border p-2 rounded">
                  {fileVersions[previewFile.id].map((version, idx) => (
                    <li key={version.id + idx} className="border-b py-1">
                      <div className="flex justify-between items-center">
                        <div>
                          {version.name} -{" "}
                          {new Date(version.createdAt ?? 0).toLocaleString()}
                        </div>
                        <button
                          className="text-sm text-blue-600 hover:underline ml-2"
                          onClick={() => {
                            // Restore this version by replacing current file in folderStructure
                            setFolderStructure((prev) => {
                              const updatedCurrent = (prev[currentFolderId] || []).map((f) =>
                                f.id === previewFile.id ? version : f
                              );
                              return {
                                ...prev,
                                [currentFolderId]: updatedCurrent,
                              };
                            });

                            // Also remove this version from versions list (optional)
                            setFileVersions((versions) => {
                              const newVersions = versions[previewFile.id].filter(
                                (_, i) => i !== idx
                              );
                              return {
                                ...versions,
                                [previewFile.id]: newVersions,
                              };
                            });

                            alert(
                              `Restored version from ${new Date(
                                version.createdAt ?? 0
                              ).toLocaleString()}`
                            );
                            setPreviewFile(null);
                          }}
                          type="button"
                        >
                          Restore
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {/* Preview content */}
            {renderPreviewContent()}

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
