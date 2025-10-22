
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { ResultSection } from './components/ResultSection';
import { generatePosts } from './services/geminiService';
import type { GeneratedPost, Difficulty } from './types';

const App: React.FC = () => {
  const [topic, setTopic] = useState<string>('');
  const [charCount, setCharCount] = useState<{ min: number; max: number }>({ min: 300, max: 600 });
  const [difficulty, setDifficulty] = useState<Difficulty>(3);
  const [isThinkingMode, setIsThinkingMode] = useState<boolean>(true);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [posts, setPosts] = useState<GeneratedPost[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) {
      setError("トピックを入力してください。");
      return;
    }
    setIsLoading(true);
    setError(null);
    setPosts([]);
    try {
      const result = await generatePosts({
        topic,
        minLength: charCount.min,
        maxLength: charCount.max,
        difficulty,
        isThinkingMode,
      });
      setPosts(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "不明なエラーが発生しました。");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [topic, charCount, difficulty, isThinkingMode]);

  const handleCopyToCSV = useCallback(() => {
    if (posts.length === 0) return;
    const csvContent = posts
      .map(p => `"${p.post.replace(/"/g, '""')}"`)
      .join('\n');
    navigator.clipboard.writeText(csvContent).then(() => {
      setCopySuccess(true);
    });
  }, [posts]);

  useEffect(() => {
    if (copySuccess) {
      const timer = setTimeout(() => setCopySuccess(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copySuccess]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-300">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <InputSection
            topic={topic}
            setTopic={setTopic}
            charCount={charCount}
            setCharCount={setCharCount}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            isThinkingMode={isThinkingMode}
            setIsThinkingMode={setIsThinkingMode}
            onGenerate={handleGenerate}
            isLoading={isLoading}
          />
          <ResultSection
            posts={posts}
            isLoading={isLoading}
            error={error}
            onCopyToCSV={handleCopyToCSV}
            copySuccess={copySuccess}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
