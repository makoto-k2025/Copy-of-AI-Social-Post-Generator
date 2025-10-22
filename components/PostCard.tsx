
import React, { useState, useCallback } from 'react';
import type { GeneratedPost } from '../types';
import { CopyIcon } from './icons/CopyIcon';
import { CheckIcon } from './icons/CheckIcon';

interface PostCardProps {
  post: GeneratedPost;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(post.post).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  }, [post.post]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden transform transition-all hover:scale-[1.01] hover:shadow-xl">
      <div className="p-6">
        <p className="whitespace-pre-wrap text-gray-800 dark:text-gray-200">
          {post.post}
        </p>
      </div>
      <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-sm text-blue-600 dark:text-blue-400">
            投稿の意図 / フック
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            {post.intent}
          </p>
        </div>
        <button
          onClick={handleCopy}
          className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200 ${
            isCopied
              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 cursor-default'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500'
          }`}
          disabled={isCopied}
        >
          {isCopied ? <CheckIcon /> : <CopyIcon />}
          <span className="ml-2">{isCopied ? 'コピー済み' : 'コピー'}</span>
        </button>
      </div>
    </div>
  );
};
