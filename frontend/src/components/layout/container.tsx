import React from 'react';

interface Props {
  children: React.ReactNode;
}

export const Container: React.FC<Props> = ({ children }) => {
  return <main className="max-w-6xl mx-auto px-4 py-6 flex-1">{children}</main>;
};