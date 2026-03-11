function Footer() {
  return (
    <footer className="bg-white/5 backdrop-blur-lg border-t border-white/10 py-4">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between text-gray-400 text-sm">
          <p>
            © {new Date().getFullYear()}{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-semibold">
              QuizMaster
            </span>
            . All rights reserved.
          </p>
          <p>🎮 Real-time multiplayer quiz game</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
