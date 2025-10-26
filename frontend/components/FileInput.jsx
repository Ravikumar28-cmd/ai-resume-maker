import React from 'react';

export default function FileInput({ onFile, file }) {
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    // This allows the reset button to clear the file input
    if (file === null && inputRef.current) {
      inputRef.current.value = '';
    }
  }, [file]);

  return (
    <div>
      <label htmlFor="resume-upload" className="block text-sm font-medium text-gray-700">Upload Resume (PDF / DOCX)</label>
      <input
        ref={inputRef}
        id="resume-upload"
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={(e) => onFile(e.target.files[0])}
        className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
      {file && <p className="mt-2 text-sm text-gray-500">Selected: {file.name}</p>}
    </div>
  )
}