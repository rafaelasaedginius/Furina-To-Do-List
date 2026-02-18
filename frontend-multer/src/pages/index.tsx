import React from 'react';
import Head from 'next/head'; // Import next/head

export default function LandingPage() {
  return (
    <>
      <Head>
        <link 
            href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800;900&display=swap" 
            rel="stylesheet"
        />
      </Head>

      <style jsx>{`
        .landing-container {
          position: fixed;
          top: 56px;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100vw;
          height: calc(100vh - 56px);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          margin: 0;
          padding: 0;
        }
        
        .bg-image {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 100%;
          background-image: url('/img/furina-bg-index.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }
        
        .blur-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: 100%;
          backdrop-filter: blur(4px);
          background-color: rgba(0, 0, 0, 0.2);
        }
        
        .content-wrapper {
          position: relative;
          z-index: 10;
          text-align: center;
          padding: 3rem 1.5rem;
          max-width: 1000px;
        }
        
        .main-title {
          font-family: 'Playfair Display', serif;
          font-size: clamp(2.5rem, 8vw, 5rem);
          font-weight: 700;
          margin-bottom: 1.5rem;
          line-height: 1.2;
        }
        
        .title-welcome {
          color: white;
          text-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          display: block;
          margin-bottom: 0.5rem;
        }
        
        .title-furina {
          background: linear-gradient(135deg, #C8E6FF 0%, #E8F4FF 50%, white 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: block;
          filter: drop-shadow(0 5px 15px rgba(0, 0, 0, 0.5));
        }
        
        .description {
          font-family: 'Playfair Display', serif;
          font-size: clamp(1.1rem, 3vw, 1.75rem);
          color: #F4F8FD;
          text-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
          margin-bottom: 2.5rem;
          max-width: 700px;
          margin-left: auto;
          margin-right: auto;
        }
        
        .cta-button {
          font-family: 'Playfair Display', serif;
          display: inline-block;
          padding: 1rem 3rem;
          font-size: 1.25rem;
          font-weight: 600;
          background-color: #1A2551;
          border: 3px solid #97D9FF;
          color: #F4F8FD;
          border-radius: 50px;
          text-decoration: none;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
          transition: all 0.3s ease;
        }
        
        .cta-button:hover {
          transform: scale(1.05);
          box-shadow: 0 15px 50px rgba(151, 217, 255, 0.4);
          color: #F4F8FD;
          text-decoration: none;
        }
        
        .decorative-blur-1 {
          position: absolute;
          top: 20%;
          left: 5%;
          width: 150px;
          height: 150px;
          background-color: #97D9FF;
          border-radius: 50%;
          filter: blur(60px);
          opacity: 0.3;
          pointer-events: none;
        }
        
        .decorative-blur-2 {
          position: absolute;
          bottom: 20%;
          right: 5%;
          width: 200px;
          height: 200px;
          background-color: #97D9FF;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.2;
          pointer-events: none;
        }
        
        @media (max-width: 768px) {
          .main-title {
            font-size: 2.5rem;
          }
          .description {
            font-size: 1.1rem;
          }
          .cta-button {
            font-size: 1.1rem;
            padding: 0.875rem 2.5rem;
          }
        }
      `}</style>

      <div className="landing-container">
        <div className="bg-image"></div>
        <div className="blur-overlay"></div>

        <div className="content-wrapper">
          <h1 className="main-title">
            <span className="title-welcome">Welcome to</span>
            <span className="title-furina">Furina To Do List</span>
          </h1>

          <p className="description">
            Organize your tasks with the help of Furina
          </p>

          <a href="/auth/register" className="cta-button">
            Get Started
          </a>

          <div className="decorative-blur-1"></div>
          <div className="decorative-blur-2"></div>
        </div>
      </div>
    </>
  );
}