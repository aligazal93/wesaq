export function SuggestionPreview({ title, before, after, onEdit, onAccept, onDiscard }: {
  title: string;
  before: string;
  after: string;
  onEdit: (value: string) => void;
  onAccept: () => void;
  onDiscard: () => void;
}) {
  return <section className="quantity-card suggestion-preview" aria-labelledby="suggestion-title">
    <h2 id="suggestion-title">{title}</h2>
    <div className="booklet-start-options">
      <div><h3>قبل</h3><p className="suggestion-before">{before}</p></div>
      <label htmlFor="suggestion-after"><strong>بعد</strong><textarea id="suggestion-after" value={after} onChange={(event) => onEdit(event.target.value)} /></label>
    </div>
    <div className="form-actions">
      <button type="button" className="button button-primary" disabled={!after.trim()} onClick={onAccept}>اعتماد</button>
      <button type="button" className="button button-secondary" onClick={() => document.getElementById("suggestion-after")?.focus()}>تعديل</button>
      <button type="button" className="button button-secondary" onClick={onDiscard}>اتركه</button>
    </div>
  </section>;
}
