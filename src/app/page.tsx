'use client';

import React from 'react';
import Link from 'next/link';
import { Camera, Zap, Volume2, Smartphone, Sparkles, BookOpen } from 'lucide-react';

export default function Home() {
  const features = [
    {
      icon: <Camera className="w-8 h-8" />,
      title: 'Real-time Object Detection',
      description: 'AI-powered object recognition using your device camera',
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: '3D AR Visualization',
      description: 'View and interact with 3D models in augmented reality',
    },
    {
      icon: <Volume2 className="w-8 h-8" />,
      title: 'Voice Narration',
      description: 'Hear detailed information about detected objects',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Voice Commands',
      description: 'Control AR objects with natural voice instructions',
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Educational Content',
      description: 'Learn fun facts and contextual information',
    },
    {
      icon: <Smartphone className="w-8 h-8" />,
      title: 'Mobile Optimized',
      description: 'Works on any device with a camera and modern browser',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-black text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800 bg-black bg-opacity-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-blue-400" />
            <span className="text-xl font-bold">AR Scanner</span>
          </div>
          <Link
            href="/ar"
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Launch App
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Augmented Reality Scanner
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Point your camera at any object and instantly see its 3D model in AR. Get real-time information through voice narration and interactive controls.
            </p>
            <div className="flex gap-4">
              <Link
                href="/ar"
                className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Start Scanning
              </Link>
              <Link
                href="#features"
                className="border border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white px-8 py-3 rounded-lg font-semibold transition-colors"
              >
                Learn More
              </Link>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl h-96 flex items-center justify-center">
            <Camera className="w-32 h-32 text-white opacity-30" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gray-900 bg-opacity-50 py-20 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-16">Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="bg-gray-800 bg-opacity-50 border border-gray-700 rounded-lg p-6 hover:border-blue-500 transition-colors"
              >
                <div className="text-blue-400 mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: 1, title: 'Point Camera', desc: 'Aim your device camera at an object' },
            { step: 2, title: 'AI Detection', desc: 'AI identifies the object in real-time' },
            { step: 3, title: 'Load 3D Model', desc: 'Fetch matching 3D model from database' },
            { step: 4, title: 'View in AR', desc: 'See the 3D model overlaid in your camera' },
          ].map((item, idx) => (
            <div
              key={idx}
              className="text-center"
            >
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold">{item.step}</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-gray-400">{item.desc}</p>
              {idx < 3 && <div className="hidden md:block text-blue-500 text-2xl mt-4">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Technology Stack */}
      <section className="bg-gray-900 bg-opacity-50 py-20 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-16">Technology Stack</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Next.js', desc: 'React framework for production' },
              { name: 'TensorFlow.js', desc: 'Browser-based AI/ML' },
              { name: 'Three.js', desc: '3D graphics rendering' },
              { name: 'AR.js', desc: 'Web-based AR library' },
              { name: 'Web Speech API', desc: 'Voice interaction' },
              { name: 'Supabase', desc: 'User data & analytics' },
            ].map((tech, idx) => (
              <div
                key={idx}
                className="bg-gray-800 bg-opacity-50 border border-gray-700 rounded-lg p-6"
              >
                <h3 className="font-semibold text-lg mb-2 text-blue-400">{tech.name}</h3>
                <p className="text-gray-400">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-4xl font-bold mb-6">Ready to Scan?</h2>
        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
          Experience the future of augmented reality with AI-powered object detection and interactive 3D visualization.
        </p>
        <Link
          href="/ar"
          className="inline-block bg-blue-600 hover:bg-blue-700 px-10 py-4 rounded-lg font-semibold text-lg transition-colors"
        >
          Launch AR Scanner
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-black bg-opacity-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400">
          <p>AR Scanner - Bringing Digital Objects to Life</p>
          <p className="text-sm mt-2">
            Built with Next.js, TensorFlow.js, Three.js, and AR.js
          </p>
        </div>
      </footer>
    </div>
  );
}
