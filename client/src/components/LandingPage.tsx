import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ForgotPasswordModal from './ForgotPasswordModal';
import ResetPasswordModal from './ResetPasswordModal';

const LandingPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = React.useState(true);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [showForgotPassword, setShowForgotPassword] = React.useState(false);
  const [showResetPassword, setShowResetPassword] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password);
      }
      navigate('/app');
    } catch (err: any) {
      setError(err.response?.data?.error || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="text-center lg:text-left">
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 animate-fade-in">
            B2B Subscription Manager
          </h1>
          <p className="text-xl text-white/90 mb-8 animate-slide-up">
            Optimize your SaaS spending with intelligent subscription management.
            Track, analyze, and save thousands on your business software costs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card animate-slide-up">
              <div className="text-3xl mb-2">📊</div>
              <h3 className="font-semibold mb-2">Analytics Dashboard</h3>
              <p className="text-sm text-muted-foreground">Real-time insights into your subscription spending</p>
            </div>
            <div className="card animate-slide-up">
              <div className="text-3xl mb-2">💰</div>
              <h3 className="font-semibold mb-2">Cost Optimization</h3>
              <p className="text-sm text-muted-foreground">Identify unused subscriptions and negotiate better deals</p>
            </div>
            <div className="card animate-slide-up">
              <div className="text-3xl mb-2">🚀</div>
              <h3 className="font-semibold mb-2">Premium Features</h3>
              <p className="text-sm text-muted-foreground">Unlimited clients and advanced reporting tools</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 animate-fade-in">
            <h3 className="text-2xl font-bold text-white mb-4">Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/20 rounded-lg p-4">
                <h4 className="text-lg font-semibold text-white mb-2">Free Plan</h4>
                <p className="text-3xl font-bold text-white mb-2">$0</p>
                <ul className="text-sm text-white/80 space-y-1">
                  <li>• Up to 2 clients</li>
                  <li>• Basic analytics</li>
                  <li>• Subscription tracking</li>
                </ul>
              </div>
              <div className="bg-gradient-secondary rounded-lg p-4 border-2 border-white/30">
                <h4 className="text-lg font-semibold text-white mb-2">Premium Plan</h4>
                <p className="text-3xl font-bold text-white mb-2">$100</p>
                <ul className="text-sm text-white/80 space-y-1">
                  <li>• Unlimited clients</li>
                  <li>• Advanced analytics</li>
                  <li>• Cost optimization tools</li>
                  <li>• Priority support</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="card max-w-md mx-auto animate-slide-up">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">
              {isLogin ? 'Welcome Back' : 'Get Started'}
            </h2>
            <p className="text-muted-foreground">
              {isLogin ? 'Sign in to your account' : 'Create your account to get started'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input w-full"
                required
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input w-full"
                required
                placeholder="••••••••"
                minLength={6}
              />
            </div>

            {error && (
              <div className="alert alert-error">
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          {isLogin && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setShowForgotPassword(true)}
                className="text-primary hover:underline text-sm"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <div className="mt-4 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary hover:underline"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const handleForgotPassword = (email: string) => {
    setResetEmail(email);
    setShowForgotPassword(false);
    setShowResetPassword(true);
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 animate-fade-in">
              B2B Subscription Manager
            </h1>
            <p className="text-xl text-white/90 mb-8 animate-slide-up">
              Optimize your SaaS spending with intelligent subscription management.
              Track, analyze, and save thousands on your business software costs.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="card animate-slide-up">
                <div className="text-3xl mb-2">📊</div>
                <h3 className="font-semibold mb-2">Dashboard Overview</h3>
                <p className="text-sm text-muted-foreground">Real-time insights into your subscription spending and active subscriptions</p>
              </div>
              <div className="card animate-slide-up">
                <div className="text-3xl mb-2">💰</div>
                <h3 className="font-semibold mb-2">Subscription Management</h3>
                <p className="text-sm text-muted-foreground">Add, edit, delete, and track all your business subscriptions</p>
              </div>
              <div className="card animate-slide-up">
                <div className="text-3xl mb-2">🚀</div>
                <h3 className="font-semibold mb-2">Savings Tracking</h3>
                <p className="text-sm text-muted-foreground">Monitor your cost savings and optimization opportunities</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 animate-fade-in">
              <h3 className="text-2xl font-bold text-white mb-4">Pricing</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/20 rounded-lg p-4">
                  <h4 className="text-lg font-semibold text-white mb-2">Free Plan</h4>
                  <p className="text-3xl font-bold text-white mb-2">$0</p>
                  <ul className="text-sm text-white/80 space-y-1">
                    <li>• 1 client</li>
                    <li>• 2 subscriptions per client</li>
                    <li>• Basic dashboard</li>
                    <li>• Subscription tracking</li>
                  </ul>
                </div>
                <div className="bg-gradient-secondary rounded-lg p-4 border-2 border-white/30">
                  <h4 className="text-lg font-semibold text-white mb-2">Premium Plan</h4>
                  <div className="mb-2">
                    <p className="text-lg font-bold text-white">$60/month</p>
                    <p className="text-sm text-white/80">or $576/year (Save 20%)</p>
                  </div>
                  <ul className="text-sm text-white/80 space-y-1">
                    <li>• 2 clients</li>
                    <li>• 10 subscriptions per client</li>
                    <li>• Advanced dashboard</li>
                    <li>• Full subscription management</li>
                    <li>• Savings tracking</li>
                    <li>• Priority support</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="card max-w-md mx-auto animate-slide-up">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">
                {isLogin ? 'Welcome Back' : 'Get Started'}
              </h2>
              <p className="text-muted-foreground">
                {isLogin ? 'Sign in to your account' : 'Create your account to get started'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input w-full"
                  required
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input w-full"
                  required
                  placeholder="••••••••"
                  minLength={6}
                />
              </div>

              {error && (
                <div className="alert alert-error">
                  <p>{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
              </button>
            </form>

            {isLogin && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowForgotPassword(true)}
                  className="text-primary hover:underline text-sm"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <div className="mt-4 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary hover:underline"
              >
                {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onSwitchToReset={handleForgotPassword}
      />

      <ResetPasswordModal
        isOpen={showResetPassword}
        onClose={() => setShowResetPassword(false)}
        email={resetEmail}
      />
    </>
  );
};

export default LandingPage;
