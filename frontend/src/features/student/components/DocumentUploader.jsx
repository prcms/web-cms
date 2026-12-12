import { useState } from 'react';
import { FileUpload } from '../../../design-system/components/index.js';
import {
  uploadRequestDocument,
  removeRequestDocument,
} from '../../../api/endpoints/requests.js';

export function DocumentUploader({ requestId, documents = [], onUpdated }) {
  const [error, setError] = useState(null);

  async function handleSelect(file) {
    setError(null);
    try {
      await uploadRequestDocument(requestId, file, 'last_class_proof');
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(fileInfo) {
    setError(null);
    try {
      await removeRequestDocument(requestId, fileInfo.fileId);
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <FileUpload
      id={`doc-upload-${requestId}`}
      label="Supporting documents (optional)"
      files={documents}
      onSelectFile={handleSelect}
      onRemoveFile={handleRemove}
      error={error}
    />
  );
}
