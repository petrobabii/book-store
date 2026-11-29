import { useState } from 'react';
import { Card, Button, Form, Spinner } from 'react-bootstrap';
import { BsRobot, BsXLg, BsSend } from 'react-icons/bs';

const BOOKS_API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/books';
const AI_API_URL = BOOKS_API.replace('/api/books', '/api/ai/recommend');

function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: 'Вітаю у BookStore! Я ваш ШІ-консультант. Підказати книгу під ваш настрій або порадити щось із каталогу?',
    },
  ]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(AI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          { role: 'ai', text: `Помилка: ${data.error || 'Не вдалося отримати відповідь'}` },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'ai', text: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Помилка мережі при з’єднанні з ШІ-сервісом.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <Button
          variant="primary"
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '25px',
            left: '25px',
            borderRadius: '50px',
            padding: '12px 20px',
            zIndex: 1050,
            boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
          }}
          className="d-flex align-items-center gap-2"
        >
          <BsRobot size={22} />
          <span>ШІ-консультант</span>
        </Button>
      )}

      {isOpen && (
        <Card
          style={{
            position: 'fixed',
            bottom: '25px',
            left: '25px',
            width: '350px',
            maxWidth: '90vw',
            zIndex: 1050,
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          }}
        >
          <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <BsRobot />
              <strong>ШІ-помічник BookStore</strong>
            </div>
            <Button variant="link" className="text-white p-0" onClick={() => setIsOpen(false)}>
              <BsXLg />
            </Button>
          </Card.Header>

          <Card.Body
            style={{
              height: '320px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              backgroundColor: '#f8f9fa',
            }}
          >
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  backgroundColor: msg.role === 'user' ? '#0d6efd' : '#ffffff',
                  color: msg.role === 'user' ? '#ffffff' : '#212529',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  maxWidth: '85%',
                  fontSize: '0.9rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div className="d-flex align-items-center gap-2 text-muted small">
                <Spinner animation="border" size="sm" />
                <span>ШІ аналізує каталог...</span>
              </div>
            )}
          </Card.Body>

          <Card.Footer className="bg-white">
            <Form onSubmit={handleSend} className="d-flex gap-2">
              <Form.Control
                type="text"
                size="sm"
                placeholder="Яку книгу порадите?"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <Button variant="primary" size="sm" type="submit" disabled={loading}>
                <BsSend />
              </Button>
            </Form>
          </Card.Footer>
        </Card>
      )}
    </>
  );
}

export default AiAssistant;