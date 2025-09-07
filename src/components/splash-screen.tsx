import Logo from './logo';

export default function SplashScreen() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <div className="animate-fade-in-scale-up">
        <Logo />
      </div>
    </div>
  );
}
