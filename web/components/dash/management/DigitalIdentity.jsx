// Private preview only. Approval and verification state must come from a separate audited issuance record.
export function DigitalIdentity({ identity, lang }) {
  const L = (en, hi) => lang === 'hi' ? hi : en;
  if (!identity) return null;
  const active = identity.access_status === 'active';
  return <section className="dsx-card stack" aria-labelledby="digital-identity-title">
    <h2 id="digital-identity-title">{L('Digital employee identity','डिजिटल कर्मचारी पहचान')}</h2>
    {!active ? <p role="status">{L('Identity preview unavailable: company access is not active.','पहचान पूर्वावलोकन उपलब्ध नहीं है: कंपनी एक्सेस सक्रिय नहीं है।')}</p> : <article style={{border:'1px solid #8aa6ca',borderRadius:16,background:'#102b50',color:'#fff',padding:20,maxWidth:440,overflowWrap:'anywhere'}}>
      <p style={{fontWeight:700,letterSpacing:1}}>THE HIMALAYAS GROUP</p>
      <p>{L('INTERNAL IDENTITY PREVIEW','आंतरिक पहचान पूर्वावलोकन')}</p>
      <hr/>
      <dl>
        <dt>{L('Name in employee directory','कर्मचारी निर्देशिका में नाम')}</dt><dd><strong>{identity.full_name}</strong></dd>
        <dt>{L('Designation','पद')}</dt><dd>{identity.designation || L('Not assigned','निर्धारित नहीं')}</dd>
        <dt>{L('Permanent employee ID','स्थायी कर्मचारी आईडी')}</dt><dd className="dsx-mono"><strong>{identity.employee_id}</strong></dd>
        <dt>{L('Office','कार्यालय')}</dt><dd>{identity.office_label || '—'}</dd>
      </dl>
      <p style={{fontWeight:700}}>{L('NOT AN ISSUED ID CARD','जारी किया गया पहचान पत्र नहीं')}</p>
    </article>}
    <p className="muted">{L('This preview uses your company directory record. Access status is not card approval. Application, issuance, QR verification and download remain unavailable until the secure approval workflow is implemented.','यह पूर्वावलोकन आपकी कंपनी निर्देशिका से है। एक्सेस स्थिति कार्ड अनुमोदन नहीं है। सुरक्षित अनुमोदन प्रक्रिया लागू होने तक आवेदन, कार्ड जारी करना, QR सत्यापन और डाउनलोड उपलब्ध नहीं हैं।')}</p>
  </section>;
}
