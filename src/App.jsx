import "./App.css";
import { useState } from "react";
import Chat from "./components/Chat";

function App() {
  const [chats, setChats] = useState([{ id: 1, name: "Чат #1", messages: [] }]);
  const [nextChatId, setNextChatId] = useState(2);
  const [activeChatId, setActiveChatId] = useState(null);

  function openNewChat() {
    const newChat = { 
      id: nextChatId, 
      name: `Чат #${nextChatId}`, 
      messages: [],
      createdAt: new Date()
    };
    setChats(prev => [...prev, newChat]);
    setNextChatId(prev => prev + 1);
    setActiveChatId(newChat.id);
  }

  function renameChat(chatId, newName) {
    setChats(prev => prev.map(chat => 
      chat.id === chatId ? { ...chat, name: newName } : chat
    ));
  }

  function selectChat(chatId) {
    setActiveChatId(chatId);
  }

  function deleteChat(chatId) {
    setChats(prev => {
      const remainingChats = prev.filter(chat => chat.id !== chatId);
      // Если удаляем чат с максимальным ID, обновляем nextChatId
      const maxId = Math.max(...remainingChats.map(chat => chat.id), 0);
      if (chatId >= nextChatId - 1) {
        setNextChatId(maxId + 1);
      }
      return remainingChats;
    });
    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  }

  function goBackToList() {
    setActiveChatId(null);
  }

  function updateChatMessages(chatId, messages) {
    setChats(prev => prev.map(chat => 
      chat.id === chatId ? { ...chat, messages } : chat
    ));
  }

  const activeChat = chats.find(chat => chat.id === activeChatId);

  if (activeChatId && activeChat) {
    return (
      <div className="chat-page">
        <div className="chat-page__header">
          <button 
            className="chat-page__back-btn"
            onClick={goBackToList}
            title="Назад к списку чатов"
          >
            ← Назад
          </button>
          <h1>Generate blog content - {activeChat.name}</h1>
          <button 
            className="chat-page__delete-btn"
            onClick={() => deleteChat(activeChatId)}
            title="Удалить чат"
          >
            🗑
          </button>
        </div>
        <Chat 
          chatId={activeChat.id} 
          messages={activeChat.messages}
          onMessagesChange={(messages) => updateChatMessages(activeChat.id, messages)}
        />
      </div>
    );
  }

  return (
    <div className="chat-page">
      <div className="chat-page__header">
        <h1>Generate blog content</h1>
        <button 
          className="btn btn__primary chat-page__new-chat-btn"
          onClick={openNewChat}
        >
          + Новый чат
        </button>
      </div>
      
      <div className="chat-page__chats-list">
        {chats.length === 0 ? (
          <div className="chat-page__empty">
            <h3>Нет чатов</h3>
            <p>Создайте новый чат для начала работы</p>
            <button 
              className="btn btn__primary"
              onClick={openNewChat}
            >
              Создать первый контент для блога
            </button>
          </div>
        ) : (
          chats.map(chat => (
            <div key={chat.id} className="chat-page__chat-item">
              <div className="chat-page__chat-info">
                <h3 className="chat-page__chat-name">{chat.name}</h3>
                <p className="chat-page__chat-meta">
                  Сообщений: {chat.messages.length} | 
                  Создан: {chat.createdAt?.toLocaleDateString() || 'Неизвестно'}
                </p>
              </div>
              <div className="chat-page__chat-actions">
                <button 
                  className="btn btn__primary chat-page__open-btn"
                  onClick={() => selectChat(chat.id)}
                >
                  Открыть
                </button>
                <button 
                  className="chat-page__rename-btn"
                  onClick={() => {
                    const newName = prompt('Введите новое название чата:', chat.name);
                    if (newName && newName.trim()) {
                      renameChat(chat.id, newName.trim());
                    }
                  }}
                  title="Переименовать чат"
                >
                  ✏️
                </button>
                <button 
                  className="chat-page__delete-btn"
                  onClick={() => deleteChat(chat.id)}
                  title="Удалить чат"
                >
                  🗑
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
