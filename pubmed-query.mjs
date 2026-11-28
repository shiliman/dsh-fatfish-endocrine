const terms = [
  ['carpal-tunnel', 'hypothyroidism carpal tunnel syndrome'],
  ['frozen-shoulder', 'hypothyroidism frozen shoulder'],
  ['dry-eye', 'hypothyroidism dry eye'],
  ['anemia', 'hypothyroidism anemia'],
  ['hyperthyroid', 'hyperthyroidism insomnia sleep'],
  ['constipation', 'hypothyroidism constipation'],
  ['urticaria', 'chronic urticaria thyroid autoimmunity'],
  ['cystitis', 'postmenopausal estrogen recurrent urinary tract infection'],
  ['gerd', 'progesterone gastroesophageal reflux lower esophageal sphincter'],
  ['gout', 'insulin resistance hyperuricemia gout'],
  ['sleep-apnea', 'obstructive sleep apnea testosterone cortisol insulin resistance'],
  ['migraine', 'melatonin migraine'],
  ['migraine-estrogen', 'estrogen migraine women'],
  ['insomnia', 'cortisol insomnia HPA axis'],
  ['ibs', 'irritable bowel syndrome CRH HPA axis'],
  ['bppv', 'vitamin D benign paroxysmal positional vertigo'],
  ['kidney-stone', 'primary hyperparathyroidism nephrolithiasis'],
  ['plantar-fasciitis', 'diabetes mellitus plantar fasciitis'],
  ['tinnitus', 'hypothyroidism tinnitus'],
  ['testosterone-anemia', 'testosterone erythropoiesis anemia men'],
  ['orthostatic', 'hypothyroidism orthostatic hypotension'],
  ['orthostatic-dm', 'diabetes autonomic neuropathy orthostatic hypotension'],
  ['lumbar-disc', 'vitamin D lumbar disc degeneration'],
  ['gastritis', 'gastrin Helicobacter pylori gastritis'],
  ['periodontitis', 'diabetes periodontitis tooth loss'],
  ['periodontitis-vd', 'vitamin D periodontitis'],
  ['eczema', 'chronic stress cortisol atopic dermatitis'],
  ['cervical', 'vitamin D chronic neck pain'],
  ['rhinitis', 'thyroid autoimmunity allergic rhinitis'],
  ['vocal-nodule', 'hypothyroidism voice dysphonia'],
  ['motion-sickness', 'motion sickness vestibular autonomic'],
  ['chilblain', 'chilblains autoimmune thyroid'],
  ['athlete-foot', 'diabetes tinea pedis'],
  ['stomatitis', 'vitamin B12 deficiency recurrent aphthous stomatitis'],
  ['angular-cheilitis', 'iron deficiency angular cheilitis'],
]

const out = []
for (const [slug, term] of terms) {
  const u = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=2&sort=relevance&term=' + encodeURIComponent(term)
  let ids = []
  try {
    const r = await fetch(u)
    const j = await r.json()
    ids = (j.esearchresult && j.esearchresult.idlist) || []
  } catch (e) {
    out.push({ slug, term, error: String(e) })
    await new Promise(s => setTimeout(s, 500))
    continue
  }
  const recs = []
  if (ids.length) {
    try {
      const s = await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=' + ids.join(','))
      const sj = await s.json()
      for (const id of ids) {
        const d = sj.result && sj.result[id]
        if (d) recs.push({ pmid: id, title: d.title, journal: d.fulljournalname || d.source, year: (d.pubdate || '').slice(0, 4) })
      }
    } catch (e) {
      out.push({ slug, term, ids, error: String(e) })
    }
  }
  out.push({ slug, term, ids, recs })
  await new Promise(s => setTimeout(s, 400))
}
console.log(JSON.stringify(out, null, 2))
