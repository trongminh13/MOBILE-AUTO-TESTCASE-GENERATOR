import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from '@/components/layout/TopBar';
import { useAppStore } from '@/store';
import * as api from '@/services/api';
import type { DocumentItem } from '@/services/api';

// =============================================================================
// Helpers
// =============================================================================

const TEXT_TYPES = ['text/plain', 'text/markdown', 'application/json', 'text/yaml', 'text/x-yaml'];
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'image/svg+xml'];

function isTextType(type: string, name?: string) {
  if (TEXT_TYPES.includes(type)) return true;
  // Fallback: check extension
  const ext = name?.split('.').pop()?.toLowerCase() ?? '';
  return ['txt', 'md', 'json', 'yaml', 'yml'].includes(ext);
}

function isImageType(type: string, name?: string) {
  if (IMAGE_TYPES.includes(type)) return true;
  const ext = name?.split('.').pop()?.toLowerCase() ?? '';
  return ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext);
}

function isPdfType(type: string, name?: string) {
  if (type.includes('pdf')) return true;
  return name?.toLowerCase().endsWith('.pdf') ?? false;
}

// =============================================================================
// Constants
// =============================================================================

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'text/plain',
  'text/markdown',
];

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

function fileIcon(type: string, name?: string) {
  if (type.includes('pdf')) return 'picture_as_pdf';
  if (type.includes('word') || type.includes('document')) return 'description';
  if (type.includes('image')) return 'image';
  if (type.includes('text')) return 'text_snippet';
  // Fallback: check extension
  const ext = name?.split('.').pop()?.toLowerCase() ?? '';
  if (['md', 'txt'].includes(ext)) return 'text_snippet';
  if (['json'].includes(ext)) return 'data_object';
  if (['yaml', 'yml'].includes(ext)) return 'code';
  return 'insert_drive_file';
}

function fileColor(type: string, name?: string) {
  if (type.includes('pdf')) return 'text-red-500';
  if (type.includes('word') || type.includes('document')) return 'text-blue-500';
  if (type.includes('image')) return 'text-green-600';
  const ext = name?.split('.').pop()?.toLowerCase() ?? '';
  if (['md', 'txt'].includes(ext)) return 'text-amber-600';
  if (['json'].includes(ext)) return 'text-purple-600';
  if (['yaml', 'yml'].includes(ext)) return 'text-teal-600';
  return 'text-on-surface-variant';
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function statusBadge(status: string) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    uploaded: { bg: 'bg-primary/10', text: 'text-primary', label: 'Uploaded' },
    processing: { bg: 'bg-tertiary-fixed/20', text: 'text-tertiary', label: 'Processing' },
    processed: { bg: 'bg-primary/10', text: 'text-primary', label: 'Ready' },
    failed: { bg: 'bg-error/10', text: 'text-error', label: 'Failed' },
  };
  const s = map[status] ?? map.uploaded;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  );
}

// =============================================================================
// Component
// =============================================================================

export const DocumentManagement: React.FC = () => {
  const {
    documents,
    documentsLoading,
    fetchDocuments,
    setCurrentDocument,
  } = useAppStore();

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Preview state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load documents on mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  // ---- Preview ----

  const fetchPreview = async (doc: DocumentItem) => {
    setPreviewUrl(null);
    setPreviewText(null);
    setPreviewLoading(true);
    setPreviewError(null);

    try {
      const res = await api.getDocumentPreview(doc.document_id);
      const url = res.data.url;
      setPreviewUrl(url);

      // For text files, fetch content
      if (isTextType(doc.file_type, doc.file_name)) {
        try {
          const textRes = await fetch(url);
          const text = await textRes.text();
          setPreviewText(text);
        } catch {
          setPreviewError('Không thể tải nội dung tệp');
        }
      }
    } catch {
      setPreviewError('Không thể tạo link xem trước');
    } finally {
      setPreviewLoading(false);
    }
  };

  // ---- Upload ----

  const handleUpload = async (file: File) => {
    // Check MIME type OR file extension (browsers often give empty type for .md)
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const allowedExts = ['pdf', 'docx', 'png', 'jpg', 'jpeg', 'txt', 'md', 'json', 'yaml', 'yml'];
    const isMimeTypeAllowed = ALLOWED_TYPES.includes(file.type);
    const isExtAllowed = allowedExts.includes(ext);

    if (!isMimeTypeAllowed && !isExtAllowed) {
      setUploadError(`Unsupported file type: ${file.type || '.' + ext}`);
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadError(`File too large (max ${formatSize(MAX_SIZE)})`);
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      await api.uploadDocument(file);
      await fetchDocuments(); // refresh list
    } catch (e: unknown) {
      setUploadError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    // reset so same file can be re-selected
    if (e.target) e.target.value = '';
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  };

  // ---- Delete ----

  const handleDelete = async (docId: string) => {
    setDeletingId(docId);
    try {
      await api.deleteDocument(docId);
      if (selectedDoc?.document_id === docId) setSelectedDoc(null);
      await fetchDocuments(); // refresh
    } catch {
      // error handled by interceptor
    } finally {
      setDeletingId(null);
    }
  };

  // ---- Select for preview ----

  const handleSelectDoc = (doc: DocumentItem) => {
    setSelectedDoc(doc);
    setCurrentDocument(doc.document_id);
    fetchPreview(doc);
  };

  // =============================================================================
  // Render
  // =============================================================================

  return (
    <>
      <TopBar />

      <div className="pt-20 px-6 pb-6 h-screen flex flex-col gap-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight">
              Quản lý tài liệu
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Cơ sở tri thức cho các tác nhân AI phân tích hệ thống.
            </p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <span className="material-symbols-outlined text-lg">upload_file</span>
            {uploading ? 'Đang tải lên...' : 'Tải tài liệu mới'}
          </button>
        </div>

        <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
          {/* Left: Upload Zone + Document List */}
          <div className="w-[35%] flex flex-col gap-6 overflow-hidden">
            {/* Upload Drop Zone */}
            <section
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-2xl p-6 border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all shrink-0
                ${dragOver
                  ? 'border-primary bg-primary/5 scale-[1.01]'
                  : 'border-outline-variant/30 hover:border-primary bg-surface-container-low'
                }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.png,.jpg,.jpeg,.txt,.md"
                onChange={onFileInputChange}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center mb-3 transition-transform">
                <span className="material-symbols-outlined text-primary text-2xl">
                  {uploading ? 'hourglass_top' : 'cloud_upload'}
                </span>
              </div>
              <h3 className="font-headline font-bold text-sm mb-1">
                {uploading ? 'Đang xử lý...' : 'Tải tài liệu mới'}
              </h3>
              <p className="text-on-surface-variant text-[10px] uppercase tracking-wide mb-4">
                PDF, DOCX, PNG, JPG, TXT hoặc MD
              </p>
              {uploadError && (
                <p className="text-[10px] text-error font-bold mb-2">{uploadError}</p>
              )}
            </section>

            {/* Document List */}
            <section className="flex-1 bg-surface-container-low rounded-2xl p-5 border border-outline-variant/10 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between mb-4 shrink-0">
                <h3 className="text-[10px] text-on-surface-variant font-label tracking-widest uppercase font-bold">
                  Tài liệu ({documents.length})
                </h3>
                <button
                  onClick={fetchDocuments}
                  className="text-primary hover:bg-primary-fixed p-1 rounded-lg transition-colors"
                  title="Refresh"
                >
                  <span className="material-symbols-outlined text-lg">refresh</span>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
                {documentsLoading && (
                  <div className="flex items-center justify-center py-8 text-on-surface-variant text-xs">
                    <span className="material-symbols-outlined animate-spin mr-2">progress_activity</span>
                    Đang tải...
                  </div>
                )}

                {!documentsLoading && documents.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 text-on-surface-variant opacity-60">
                    <span className="material-symbols-outlined text-4xl mb-2">folder_open</span>
                    <p className="text-xs">Chưa có tài liệu nào</p>
                  </div>
                )}

                {documents.map((doc) => {
                  const isActive = selectedDoc?.document_id === doc.document_id;
                  const isDeleting = deletingId === doc.document_id;
                  return (
                    <div
                      key={doc.document_id}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer group
                        ${isActive
                          ? 'bg-primary/5 rounded-xl shadow-sm border border-primary/20 ring-1 ring-primary/10'
                          : 'hover:bg-surface-container-high'
                        }`}
                      onClick={() => handleSelectDoc(doc)}
                    >
                      <span className={`material-symbols-outlined text-lg shrink-0 ${fileColor(doc.file_type, doc.file_name)}`}>
                        {fileIcon(doc.file_type, doc.file_name)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{doc.file_name}</p>
                        <p className="text-[9px] text-on-surface-variant uppercase">
                          {formatSize(doc.file_size)} • {formatDate(doc.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {statusBadge(doc.status)}
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(doc.document_id); }}
                          disabled={isDeleting}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-error/10 text-on-surface-variant hover:text-error transition-all disabled:opacity-50"
                          title="Xóa"
                        >
                          <span className="material-symbols-outlined text-sm">
                            {isDeleting ? 'hourglass_top' : 'delete'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right: Document Preview */}
          <div className="flex-1 flex flex-col gap-6 overflow-hidden">
            <section className="flex-1 bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10 flex flex-col relative">
              {/* Preview header */}
              <div className="px-5 py-3 bg-surface-container flex items-center justify-between shrink-0 z-10">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-lg">visibility</span>
                  <h3 className="font-headline font-bold text-sm uppercase tracking-wider">
                    Bản xem trước tài liệu
                  </h3>
                </div>
              </div>

              {/* Preview body */}
              <div className="flex-1 m-4 rounded-xl shadow-inner overflow-hidden flex flex-col z-10 border border-outline-variant/5 bg-white">
                {!selectedDoc ? (
                  <div className="flex-1 flex flex-col items-center justify-center opacity-40">
                    <span className="material-symbols-outlined text-6xl mb-4">description</span>
                    <p className="text-sm font-medium">Chọn một tài liệu từ danh sách bên trái để xem trước.</p>
                  </div>
                ) : previewLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl animate-spin mb-3">progress_activity</span>
                    <p className="text-sm">Đang tải bản xem trước...</p>
                  </div>
                ) : previewError ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-error">
                    <span className="material-symbols-outlined text-4xl mb-2">error</span>
                    <p className="text-sm font-bold">{previewError}</p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {/* Image preview */}
                    {isImageType(selectedDoc.file_type, selectedDoc.file_name) && previewUrl && (
                      <div className="flex-1 flex items-center justify-center p-8">
                        <img
                          src={previewUrl}
                          alt={selectedDoc.file_name}
                          className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                        />
                      </div>
                    )}

                    {/* PDF preview */}
                    {isPdfType(selectedDoc.file_type, selectedDoc.file_name) && previewUrl && (
                      <iframe
                        src={previewUrl}
                        className="w-full h-full border-0"
                        title={selectedDoc.file_name}
                      />
                    )}

                    {/* Text file preview */}
                    {isTextType(selectedDoc.file_type, selectedDoc.file_name) && previewText !== null && (
                      <div className="p-6">
                        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-outline-variant/10">
                          <span className={`material-symbols-outlined text-lg ${fileColor(selectedDoc.file_type, selectedDoc.file_name)}`}>
                            {fileIcon(selectedDoc.file_type, selectedDoc.file_name)}
                          </span>
                          <div>
                            <h4 className="font-bold text-sm">{selectedDoc.file_name}</h4>
                            <p className="text-[10px] text-on-surface-variant font-label uppercase">
                              {formatSize(selectedDoc.file_size)} • {selectedDoc.file_type}
                            </p>
                          </div>
                        </div>
                        <pre className="font-mono text-xs leading-relaxed text-on-surface whitespace-pre-wrap break-words">
                          {previewText}
                        </pre>
                      </div>
                    )}

                    {/* Unsupported type fallback */}
                    {!isImageType(selectedDoc.file_type, selectedDoc.file_name) && !isPdfType(selectedDoc.file_type, selectedDoc.file_name) && !isTextType(selectedDoc.file_type, selectedDoc.file_name) && (
                      <div className="flex-1 flex flex-col items-center justify-center opacity-60 p-8">
                        <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 ${fileColor(selectedDoc.file_type, selectedDoc.file_name).replace('text-', 'bg-').replace('500', '50').replace('600', '100')}`}>
                          <span className={`material-symbols-outlined text-4xl ${fileColor(selectedDoc.file_type, selectedDoc.file_name)}`}>
                            {fileIcon(selectedDoc.file_type, selectedDoc.file_name)}
                          </span>
                        </div>
                        <h4 className="font-bold text-base mb-1">{selectedDoc.file_name}</h4>
                        <p className="text-xs text-on-surface-variant mb-4">
                          {selectedDoc.file_type} • {formatSize(selectedDoc.file_size)}
                        </p>
                        <p className="text-[11px] text-on-surface-variant text-center max-w-sm">
                          Xem trước không khả dụng cho loại tệp này.
                          Nội dung sẽ được trích xuất khi chạy Agent phân tích.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Decorative blur */}
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            </section>
          </div>
        </div>
      </div>
    </>
  );
};
