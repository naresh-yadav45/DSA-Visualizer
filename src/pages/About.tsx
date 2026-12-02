import { useState } from 'react'
import { Page, Ext, Note } from '../components/ui'
export default function About() {
  const [fb, setFb] = useState(''); const [copied, setCopied] = useState(false)
  return (
    <Page title="About DSA Visualizer" lead="DSA Visualizer – Master Data Structures & Algorithms: an interactive academy that teaches DSA through real, step-by-step algorithm execution.">
      <div className="card space-y-2"><h2 className="h2">Designed &amp; Developed by Naresh Yadav</h2><p><Ext href="https://github.com/naresh-yadav45">github.com/naresh-yadav45</Ext></p></div>
      <div className="card space-y-2 prose-p"><h2 className="h2">How to trust this site</h2><ul className="list-disc pl-5"><li>Every visualizer runs the real algorithm (see <code>src/engines</code>) and the engines are covered by 30+ automated test groups (<code>npm test</code>).</li><li>The C++, Java and Python samples were compiled and run with tests (<code>samples/run_all.sh</code>).</li><li>Video and book links are labelled with how they were verified; paid books are never presented as free; timings are measured in your browser and never invented.</li><li>Progress is local to your browser.</li></ul></div>
      <div className="card space-y-2"><h2 className="h2">Contact / feedback</h2><p className="text-sm text-mute">This project has no server, so feedback cannot be submitted from here. Write your message below, copy it, and send it through the creator’s GitHub profile (open an issue on the project repository, or message through GitHub).</p><label className="label" htmlFor="fb">Your feedback</label><textarea id="fb" className="input min-h-28" value={fb} onChange={(e) => setFb(e.target.value)} /><div className="flex items-center gap-2"><button className="btn-primary" disabled={!fb.trim()} onClick={async () => { try { await navigator.clipboard.writeText(fb); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { setCopied(false) } }}>{copied ? 'Copied' : 'Copy feedback'}</button><Ext href="https://github.com/naresh-yadav45">Open GitHub profile</Ext></div></div>
      <Note>LeetCode, HackerRank, GeeksforGeeks, Codeforces, AtCoder, CSES, YouTube channels and all books mentioned belong to their owners. This is an independent educational project.</Note>
    </Page>
  )
}
