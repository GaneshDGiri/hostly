import React from 'react';

const PlanCard = ({ plan, isAnnual }) => {
  const discountedPrice = (p) => (p === "0" ? "0" : Math.round(parseInt(p) * 0.8));

  return (
    <div style={{
      background: '#fff', border: plan.featured ? '2px solid #0ea5e9' : '1px solid #e2e8f0',
      borderRadius: '16px', padding: '32px', position: 'relative'
    }}>
      {plan.featured && (
        <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: '#0ea5e9', color: '#fff', fontSize: 12, padding: '4px 14px', borderRadius: 999 }}>
          Most popular
        </div>
      )}
      <h3 style={{ fontSize: 18, fontWeight: 'bold' }}>{plan.name}</h3>
      <p style={{ color: '#64748b', fontSize: 13, marginBottom: 16 }}>{plan.desc}</p>
      <div style={{ fontSize: 40, fontWeight: 'bold', marginBottom: 16 }}>
        ${isAnnual ? discountedPrice(plan.price) : plan.price}
        <span style={{ fontSize: 13, color: '#64748b', fontWeight: 'normal' }}>/{plan.period}</span>
      </div>
      <button style={{
        width: '100%', padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
        background: plan.featured ? '#0ea5e9' : '#f1f5f9', color: plan.featured ? '#fff' : '#0f172a', fontWeight: 'bold'
      }}>
        {plan.cta}
      </button>
      <ul style={{ marginTop: 24, listStyle: 'none', padding: 0 }}>
        {plan.features.map(f => (
          <li key={f} style={{ marginBottom: 8, fontSize: 14 }}>✓ {f}</li>
        ))}
      </ul>
    </div>
  );
};

export default PlanCard;