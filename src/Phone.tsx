import React from 'react';

export const Phone: React.FC<{w: number; h: number; children: React.ReactNode; glow?: string}> = ({
  w,
  h,
  children,
  glow,
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 56,
      border: '10px solid #1b1b1d',
      background: '#0d0d0f',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: glow ? `0 0 70px ${glow}` : '0 30px 80px rgba(0,0,0,0.6)',
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: 12,
        left: '50%',
        marginLeft: -45,
        width: 90,
        height: 24,
        borderRadius: 14,
        background: '#000',
        zIndex: 5,
      }}
    />
    {children}
  </div>
);
