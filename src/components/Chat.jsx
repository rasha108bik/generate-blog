import { useRef, useState } from "react";

function Chat({ chatId, messages = [], onMessagesChange }) {
  const [text, setText] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  function simulateFileUpload(file, onProgress, onComplete) {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          onComplete();
          resolve();
        }
        onProgress(progress);
      }, 100);
    });
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim() && !fileInputRef.current?.files?.length) return;

    const newMessages = [];

    if (text.trim()) {
      newMessages.push({ id: crypto.randomUUID(), type: "text", content: text.trim() });
    }

    const files = Array.from(fileInputRef.current?.files || []);
    
    if (files.length > 0) {
      setIsUploading(true);
      setUploadProgress(0);

      for (const file of files) {
        await simulateFileUpload(
          file,
          (progress) => setUploadProgress(progress),
          () => {
            const url = URL.createObjectURL(file);
            const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "image" : "file";
            newMessages.push({ id: crypto.randomUUID(), type: kind, content: url, name: file.name });
          }
        );
      }

      setIsUploading(false);
      setUploadProgress(0);
    }

    const updatedMessages = [...messages, ...newMessages];
    onMessagesChange(updatedMessages);
    setText("");
    setSelectedFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleFileChange(e) {
    const newFiles = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...newFiles]);
  }

  function removeSelectedFile(index) {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    
    // Update the file input
    const dt = new DataTransfer();
    newFiles.forEach(file => dt.items.add(file));
    if (fileInputRef.current) {
      fileInputRef.current.files = dt.files;
    }
  }


  return (
    <div className="chat">
      <div className="chat__messages">
        {messages.map((m) => (
          <div key={m.id} className="chat__message">
            {m.type === "text" && <div className="chat__bubble">{m.content}</div>}
            {m.type === "image" && (
              <div className="chat__media">
                <img src={m.content} alt={m.name || "image"} />
              </div>
            )}
            {m.type === "video" && (
              <div className="chat__media">
                <video src={m.content} controls />
              </div>
            )}
            {m.type === "file" && (
              <a href={m.content} download={m.name} className="chat__file">{m.name || "file"}</a>
            )}
          </div>
        ))}
      </div>
      {isUploading && (
        <div className="chat__upload-progress">
          <div className="chat__progress-bar">
            <div 
              className="chat__progress-fill" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <span className="chat__progress-text">Загрузка: {Math.round(uploadProgress)}%</span>
        </div>
      )}
      {selectedFiles.length > 0 && (
        <div className="chat__selected-files">
          <div className="chat__files-header">
            Выбранные файлы ({selectedFiles.length}):
          </div>
          {selectedFiles.map((file, index) => (
            <div key={index} className="chat__file-item">
              <span className="chat__file-name">{file.name}</span>
              <span className="chat__file-size">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
              <button 
                type="button" 
                className="chat__remove-file"
                onClick={() => removeSelectedFile(index)}
              >
                ✕
              </button>
            </div>
          ))}
          <button 
            type="button" 
            className="chat__add-more-files"
            onClick={() => fileInputRef.current?.click()}
          >
            + Добавить еще файлы
          </button>
        </div>
      )}
      <form className="chat__form" onSubmit={handleSend}>
        <input 
          ref={fileInputRef} 
          type="file" 
          className="chat__file-input" 
          accept="image/*,video/*" 
          multiple 
          onChange={handleFileChange}
        />
        <input
          type="text"
          className="chat__input"
          placeholder="Введите сообщение..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn__primary" disabled={isUploading}>
          {isUploading ? "Загрузка..." : "Отправить"}
        </button>
      </form>
    </div>
  );
}

export default Chat;


