import { useState, useRef, useEffect } from 'react';
import { Input, Button, List, Avatar } from 'antd';
import { SendOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import { chatWithAI } from '@/services/divination';
import styles from './ChatBox.module.css';

const { TextArea } = Input;

interface Conversation {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  recordId: number;
  conversations: Conversation[];
  onUpdate: (record: any) => void;
}

export default function ChatBox({ recordId, conversations, onUpdate }: Props) {
  const [messages, setMessages] = useState<Conversation[]>(conversations);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(conversations);
  }, [conversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const question = input.trim();
    setInput('');
    setLoading(true);

    try {
      const res = await chatWithAI(recordId, question);
      if (res.code === 200) {
        setMessages(res.data.conversations);
        onUpdate((prev: any) => ({ ...prev, conversations: res.data.conversations }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.messages}>
        {messages.length === 0 ? (
          <div className={styles.empty}>可以继续追问关于这个卦象的问题...</div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`${styles.message} ${msg.role === 'user' ? styles.user : styles.assistant}`}
            >
              <Avatar
                icon={msg.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
                className={msg.role === 'user' ? styles.userAvatar : styles.aiAvatar}
              />
              <div className={styles.content}>
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className={styles.inputArea}>
        <TextArea
          value={input}
          onChange={e => setInput(e.target.value)}
          onPressEnter={e => {
            if (!e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="输入您的问题... (Shift+Enter 换行)"
          autoSize={{ minRows: 1, maxRows: 3 }}
          disabled={loading}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          loading={loading}
          disabled={!input.trim()}
        >
          发送
        </Button>
      </div>
    </div>
  );
}
