import { Link } from 'react-router-dom';
import {
  Zap, Brain, Shield, BarChart3, Link2, Clock,
  ArrowRight, Sparkles,
} from 'lucide-react';

const features = [
  {
    icon: Link2,
    title: 'Unified Aggregation',
    description: 'Pull tasks from Jira, Slack, Teams, Gmail, Calendar, and GitHub into one clean view.',
  },
  {
    icon: Brain,
    title: 'AI-Powered Prioritization',
    description: 'Smart scoring based on urgency, deadlines, dependencies, and source importance.',
  },
  {
    icon: Sparkles,
    title: 'Hidden Task Discovery',
    description: 'Detect actionable items buried in Slack messages, emails, and meeting notes.',
  },
  {
    icon: BarChart3,
    title: 'Workload Analytics',
    description: 'Real-time productivity trends, workload distribution, and completion tracking.',
  },
  {
    icon: Shield,
    title: 'Risk Prediction',
    description: 'Early warnings for overdue tasks, overload risks, and project delays.',
  },
  {
    icon: Clock,
    title: 'Daily Intelligence Brief',
    description: 'Start every day with an AI-generated summary of priorities and alerts.',
  },
];

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-badge">
          <Zap size={14} />
          <span>AI-Powered Work Intelligence</span>
        </div>
        <h1 className="landing-title">
          Your Work, <span className="gradient-text">Intelligently</span> Organized
        </h1>
        <p className="landing-description">
          Stop drowning in scattered tasks across Jira, Slack, email, and calendars.
          AWCC unifies everything into one AI-prioritized command center.
        </p>
        <div className="landing-cta">
          <Link to="/register" className="btn btn-primary">
            Get Started Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2 className="landing-features-title">
          Everything You Need to <span style={{ color: 'var(--color-accent)' }}>Own Your Day</span>
        </h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="feature-card animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="feature-icon">
                <feature.icon size={24} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        textAlign: 'center',
        padding: 'var(--space-20) var(--space-6)',
        background: 'var(--gradient-card)',
        borderTop: '1px solid var(--color-border)',
      }}>
        <h2 style={{ fontSize: 'var(--font-size-3xl)', marginBottom: 'var(--space-4)' }}>
          Ready to Take Control?
        </h2>
        <p style={{ maxWidth: '500px', margin: '0 auto var(--space-8)', color: 'var(--color-text-secondary)' }}>
          Join the intelligent way to manage work. Set up in under 2 minutes.
        </p>
        <Link to="/register" className="btn btn-primary btn-lg">
          Start Now <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
